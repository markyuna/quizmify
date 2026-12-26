import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { TRAFFIC_BOUNCE_ENGAGED_MS, TRAFFIC_LIVE_WINDOW_MINUTES, TRAFFIC_VISIT_GAP_MINUTES } from "./config";
import {
  TRAFFIC_DIMENSIONS,
  TRAFFIC_NONE,
  type TrafficDimension,
  type TrafficFilters,
  type TrafficLive,
  type TrafficPoint,
  type TrafficQuality,
  type TrafficRange,
  type TrafficReport,
  type TrafficRow,
  type TrafficSegment,
  type TrafficTotals,
} from "./types";

/** Rows returned per breakdown. */
const MAX_ROWS = 100;

/**
 * `start` is relative to the current time in the viewer's timezone; the
 * previous period is the same window moved back by `shift` and cut at the
 * same elapsed time, so a day in progress isn't compared to a full one.
 */
const RANGES: Record<
  TrafficRange,
  { unit: TrafficReport["unit"]; start: Prisma.Sql; shift: string }
> = {
  today: { unit: "hour", start: Prisma.sql`date_trunc('day', local_now)`, shift: "1 day" },
  "7d": { unit: "day", start: Prisma.sql`date_trunc('day', local_now) - interval '6 days'`, shift: "7 days" },
  "30d": { unit: "day", start: Prisma.sql`date_trunc('day', local_now) - interval '29 days'`, shift: "30 days" },
  "90d": { unit: "day", start: Prisma.sql`date_trunc('day', local_now) - interval '89 days'`, shift: "90 days" },
  "12m": {
    unit: "month",
    start: Prisma.sql`date_trunc('month', local_now) - interval '11 months'`,
    shift: "12 months",
  },
};

/** Visit-level column behind each dimension ("page" is matched on all pages). */
const VISIT_COLUMNS: Record<Exclude<TrafficDimension, "page">, Prisma.Sql> = {
  entry: Prisma.sql`entry`,
  exit: Prisma.sql`exit`,
  source: Prisma.sql`source`,
  campaign: Prisma.sql`campaign`,
  country: Prisma.sql`country`,
  language: Prisma.sql`language`,
  device: Prisma.sql`device`,
  browser: Prisma.sql`browser`,
  os: Prisma.sql`os`,
};

/**
 * Every filter selects whole visits: filtering on a page keeps the visits
 * that went through it, with all their other pages. So every number on the
 * dashboard always describes the same set of visits.
 */
function filterSql(filters: TrafficFilters): Prisma.Sql {
  const conditions = TRAFFIC_DIMENSIONS.flatMap((dimension) => {
    const value = filters[dimension];
    if (value === undefined) return [];
    if (dimension === "page") return [Prisma.sql`${value} = ANY(paths)`];
    return [Prisma.sql`COALESCE(${VISIT_COLUMNS[dimension]}, ${TRAFFIC_NONE}) = ${value}`];
  });
  return conditions.length ? Prisma.join(conditions, " AND ") : Prisma.sql`TRUE`;
}

const TOTALS = Prisma.sql`
  COUNT(DISTINCT "visitorHash") AS visitors,
  COUNT(*) AS visits,
  COALESCE(SUM(pageviews), 0) AS pageviews,
  AVG(CASE WHEN pageviews = 1 AND engaged < ${TRAFFIC_BOUNCE_ENGAGED_MS} THEN 1.0 ELSE 0 END) AS "bounceRate",
  AVG(engaged) AS "avgEngagedMs"
`;

const EMPTY_TOTALS: TrafficTotals = {
  visitors: 0,
  visits: 0,
  pageviews: 0,
  bounceRate: null,
  avgEngagedMs: null,
};

type RawReport = {
  totals: Array<TrafficTotals & { period: "current" | "previous" }>;
  quality: Array<{ quality: TrafficQuality; visitors: number }>;
  buckets: Array<{ bucket: string; started: boolean }>;
  points: Array<TrafficTotals & { period: "current" | "previous"; bucket: string }>;
  rows: Array<TrafficRow & { dimension: TrafficDimension }>;
};

function pickTotals(row: TrafficTotals | undefined): TrafficTotals {
  if (!row) return EMPTY_TOTALS;
  const { visitors, visits, pageviews, bounceRate, avgEngagedMs } = row;
  return { visitors, visits, pageviews, bounceRate, avgEngagedMs };
}

/**
 * The whole dashboard in one round trip. Visits aren't stored: they're
 * rebuilt here from each visitor's page views, starting a new one after
 * TRAFFIC_VISIT_GAP_MINUTES of inactivity. A visit's source, country and
 * device are those of its first page.
 *
 * `timeZone` must already be validated: it's passed as a parameter, but an
 * unknown zone makes Postgres throw.
 */
export async function getTrafficReport(params: {
  range: TrafficRange;
  segment: TrafficSegment;
  filters: TrafficFilters;
  timeZone: string;
}): Promise<TrafficReport> {
  const { range, segment, filters, timeZone } = params;
  const { unit, start, shift } = RANGES[range];
  const toUtc = (local: Prisma.Sql) => Prisma.sql`((${local}) AT TIME ZONE ${timeZone}) AT TIME ZONE 'UTC'`;

  const [row] = await prisma.$queryRaw<Array<{ report: RawReport }>>`
    WITH clock AS (
      SELECT now() AT TIME ZONE ${timeZone} AS local_now
    ), local_bounds AS (
      SELECT local_now, ${start} AS local_start, ${shift}::interval AS shift FROM clock
    ), bounds AS (
      SELECT *,
        ${toUtc(Prisma.sql`local_start`)} AS start_utc,
        ${toUtc(Prisma.sql`local_start - shift`)} AS prev_start_utc,
        ${toUtc(Prisma.sql`local_now - shift`)} AS prev_end_utc
      FROM local_bounds
    ), views AS (
      SELECT v.*,
        lag(v."lastSeenAt") OVER (PARTITION BY v."visitorHash" ORDER BY v."createdAt", v.id) AS prev_seen,
        CASE
          WHEN bool_or(v."isBot") OVER (PARTITION BY v."visitorHash") THEN 'bot'
          WHEN bool_or(v."interacted") OVER (PARTITION BY v."visitorHash") THEN 'human'
          ELSE 'suspect'
        END AS quality
      FROM "TrafficPageView" v, bounds
      WHERE v."createdAt" >= prev_start_utc
    ), numbered AS (
      SELECT *,
        COUNT(*) FILTER (
          WHERE prev_seen IS NULL
             OR "createdAt" - prev_seen > ${TRAFFIC_VISIT_GAP_MINUTES} * interval '1 minute'
        ) OVER (PARTITION BY "visitorHash" ORDER BY "createdAt", id) AS visit_no
      FROM views
    ), all_visits AS (
      SELECT "visitorHash", visit_no, quality,
        MIN("createdAt") AS started,
        COUNT(*) AS pageviews,
        SUM("engagedMs") AS engaged,
        array_agg(DISTINCT path::text) AS paths,
        (array_agg(path ORDER BY "createdAt", id))[1] AS entry,
        (array_agg(path ORDER BY "createdAt" DESC, id DESC))[1] AS exit,
        (array_agg(source ORDER BY "createdAt", id))[1] AS source,
        (array_agg("utmCampaign" ORDER BY "createdAt", id))[1] AS campaign,
        (array_agg(country ORDER BY "createdAt", id))[1] AS country,
        (array_agg(language ORDER BY "createdAt", id))[1] AS language,
        (array_agg(device ORDER BY "createdAt", id))[1] AS device,
        (array_agg(browser ORDER BY "createdAt", id))[1] AS browser,
        (array_agg(os ORDER BY "createdAt", id))[1] AS os
      FROM numbered
      GROUP BY "visitorHash", visit_no, quality
    ), matching AS (
      SELECT all_visits.*,
        CASE WHEN started >= start_utc THEN 'current' ELSE 'previous' END AS period,
        -- Previous visits are moved onto the current period's buckets.
        date_trunc(
          ${unit},
          ((started AT TIME ZONE 'UTC') AT TIME ZONE ${timeZone})
            + CASE WHEN started >= start_utc THEN interval '0' ELSE shift END
        ) AS bucket
      FROM all_visits, bounds
      WHERE (started >= start_utc OR started <= prev_end_utc) AND ${filterSql(filters)}
    ), visits AS (
      SELECT * FROM matching WHERE ${segment} = 'all' OR quality = ${segment}
    ), breakdown AS (
      SELECT d.dimension, d.key, COUNT(DISTINCT "visitorHash") AS visitors, SUM(pageviews) AS views
      FROM visits
      CROSS JOIN LATERAL (VALUES
        ('entry', entry), ('exit', exit), ('source', source), ('campaign', campaign),
        ('country', country), ('language', language), ('device', device),
        ('browser', browser), ('os', os)
      ) AS d(dimension, key)
      WHERE period = 'current' AND NOT (d.dimension = 'campaign' AND d.key IS NULL)
      GROUP BY 1, 2
      UNION ALL
      SELECT 'page', n.path, COUNT(DISTINCT n."visitorHash"), COUNT(*)
      FROM numbered n
      JOIN visits USING ("visitorHash", visit_no)
      WHERE visits.period = 'current'
      GROUP BY 2
    ), ranked AS (
      SELECT dimension, COALESCE(key, ${TRAFFIC_NONE}) AS key, visitors, views,
        row_number() OVER (PARTITION BY dimension ORDER BY visitors DESC, views DESC, key) AS position
      FROM breakdown
    )
    SELECT json_build_object(
      'totals', (SELECT COALESCE(json_agg(t), '[]') FROM (
        SELECT period, ${TOTALS} FROM visits GROUP BY period
      ) t),
      'quality', (SELECT COALESCE(json_agg(q), '[]') FROM (
        SELECT quality, COUNT(DISTINCT "visitorHash") AS visitors
        FROM matching WHERE period = 'current' GROUP BY quality
      ) q),
      'buckets', (SELECT json_agg(b ORDER BY b.bucket) FROM (
        SELECT to_char(g, 'YYYY-MM-DD"T"HH24:MI') AS bucket, g <= local_now AS started
        FROM bounds, generate_series(
          local_start,
          -- "Today" draws the full day; other ranges end with the current bucket.
          CASE WHEN ${unit} = 'hour' THEN local_start + interval '23 hours' ELSE local_now END,
          ('1 ' || ${unit})::interval
        ) g
      ) b),
      'points', (SELECT COALESCE(json_agg(p), '[]') FROM (
        SELECT period, to_char(bucket, 'YYYY-MM-DD"T"HH24:MI') AS bucket, ${TOTALS}
        FROM visits GROUP BY visits.period, visits.bucket
      ) p),
      'rows', (SELECT COALESCE(json_agg(r ORDER BY r.position), '[]') FROM (
        SELECT dimension, key, visitors, views, position FROM ranked WHERE position <= ${MAX_ROWS}
      ) r)
    ) AS report
  `;

  const raw = row.report;
  const totals = (period: string) => pickTotals(raw.totals.find((entry) => entry.period === period));
  const points = new Map(raw.points.map((point) => [`${point.period}|${point.bucket}`, point]));

  const dimensions = Object.fromEntries(
    TRAFFIC_DIMENSIONS.map((dimension): [TrafficDimension, TrafficRow[]] => [
      dimension,
      raw.rows
        .filter((entry) => entry.dimension === dimension)
        .map(({ key, visitors, views }) => ({ key, visitors, views })),
    ])
  ) as Record<TrafficDimension, TrafficRow[]>;

  const previous = totals("previous");
  const quality = (name: TrafficQuality) => raw.quality.find((q) => q.quality === name)?.visitors ?? 0;

  return {
    range,
    unit,
    current: totals("current"),
    previous,
    hasPrevious: previous.visits > 0,
    quality: { human: quality("human"), suspect: quality("suspect"), bot: quality("bot") },
    series: raw.buckets.map(
      ({ bucket, started }): TrafficPoint => ({
        bucket,
        current: started ? pickTotals(points.get(`current|${bucket}`)) : null,
        previous: started ? pickTotals(points.get(`previous|${bucket}`)) : null,
      })
    ),
    dimensions,
  };
}

/** Who is on the site right now, and where. */
export async function getTrafficLive(segment: TrafficSegment): Promise<TrafficLive> {
  const [row] = await prisma.$queryRaw<Array<{ live: TrafficLive }>>`
    WITH recent AS (
      SELECT *, now() AT TIME ZONE 'UTC' AS now_utc,
        CASE
          WHEN bool_or("isBot") OVER (PARTITION BY "visitorHash") THEN 'bot'
          WHEN bool_or("interacted") OVER (PARTITION BY "visitorHash") THEN 'human'
          ELSE 'suspect'
        END AS quality
      FROM "TrafficPageView"
      WHERE "createdAt" > (now() AT TIME ZONE 'UTC') - interval '1 day'
    ), matching AS (
      SELECT * FROM recent WHERE ${segment} = 'all' OR quality = ${segment}
    ), online AS (
      SELECT DISTINCT ON ("visitorHash") "visitorHash", path, COALESCE(country, ${TRAFFIC_NONE}) AS country
      FROM matching
      WHERE "lastSeenAt" > now_utc - ${TRAFFIC_LIVE_WINDOW_MINUTES} * interval '1 minute'
      ORDER BY "visitorHash", "lastSeenAt" DESC, "createdAt" DESC
    )
    SELECT json_build_object(
      'visitors', (SELECT COUNT(*) FROM online),
      'pages', (SELECT COALESCE(json_agg(p), '[]') FROM (
        SELECT path, COUNT(*) AS visitors FROM online GROUP BY path ORDER BY 2 DESC, 1 LIMIT 5
      ) p),
      'countries', (SELECT COALESCE(json_agg(c), '[]') FROM (
        SELECT country, COUNT(*) AS visitors FROM online GROUP BY country ORDER BY 2 DESC, 1 LIMIT 5
      ) c),
      'perMinute', (
        SELECT json_agg((
          SELECT COUNT(*) FROM matching
          WHERE "createdAt" <= now_utc - m * interval '1 minute'
            AND "createdAt" > now_utc - (m + 1) * interval '1 minute'
        ) ORDER BY m DESC)
        FROM generate_series(0, 29) m
      )
    ) AS live
  `;
  return row.live;
}

/** True when a table of the admin panel hasn't been created in this database yet. */
export function isMissingAdminTable(error: unknown): boolean {
  const text = error instanceof Error ? `${error.message} ${JSON.stringify(error)}` : "";
  return /Traffic(PageView|Event)|AppError/.test(text) && /42P01|does not exist/.test(text);
}
