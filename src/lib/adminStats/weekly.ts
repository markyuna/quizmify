import { getAdminUserIds } from "@/lib/adminIds";
import { prisma } from "@/lib/db";
import { countFunnel } from "./funnel";
import { getGameStats } from "./games";
import { weekPeriod } from "./range";

const TOP_ROWS = 5;

const METRICS = ["visitors", "guestStart", "guestFinish", "signups", "games", "checkout", "errors"] as const;
export type WeeklyMetric = (typeof METRICS)[number];

/** Measured only since each table was created, unlike accounts and games. */
const TRAFFIC_METRICS: readonly WeeklyMetric[] = ["visitors", "guestStart", "guestFinish", "checkout"];

export type WeeklyReport = {
  /** First and last day covered. */
  from: Date;
  to: Date;
  /** `previous` is null when that week wasn't fully measured. */
  metrics: Array<{ metric: WeeklyMetric; current: number; previous: number | null }>;
  sources: Array<{ key: string; visitors: number }>;
  games: Array<{ kind: Awaited<ReturnType<typeof getGameStats>>[number]["kind"]; started: number }>;
  /** Set when measuring started during the week reported. */
  trafficSince: Date | null;
};

async function countWeek(weeksBack: number, timeZone: string) {
  const period = weekPeriod(weeksBack, timeZone);
  const [funnel, games, [counts]] = await Promise.all([
    countFunnel(period),
    getGameStats({ period, includeAdmins: false }),
    prisma.$queryRaw<Array<{ start: Date; end: Date; signups: number; errors: number }>>`
      SELECT ${period.start} AS start, ${period.end} AS "end",
        (SELECT COUNT(*)::int FROM "User"
          WHERE "createdAt" >= ${period.start} AND "createdAt" < ${period.end}
            AND id <> ALL(${getAdminUserIds()}::text[])) AS signups,
        -- Stored per UTC day: one that spans midnight counts where it ended.
        (SELECT COALESCE(SUM(count), 0)::int FROM "AppError"
          WHERE "lastSeenAt" >= ${period.start} AND "lastSeenAt" < ${period.end}) AS errors
    `,
  ]);

  const values: Record<WeeklyMetric, number> = {
    visitors: funnel.total.visitors,
    guestStart: funnel.total.guestStart,
    guestFinish: funnel.total.guestFinish,
    checkout: funnel.total.checkout,
    signups: counts.signups,
    games: games.reduce((sum, game) => sum + game.started, 0),
    errors: counts.errors,
  };
  return { ...counts, values, sources: funnel.sources, games };
}

/** The 7 full days before today against the 7 before those. */
export async function getWeeklyReport(timeZone: string): Promise<WeeklyReport> {
  const [current, previous, [since]] = await Promise.all([
    countWeek(0, timeZone),
    countWeek(1, timeZone),
    prisma.$queryRaw<Array<{ traffic: Date | null; errors: Date | null }>>`
      SELECT (SELECT MIN("createdAt") FROM "TrafficPageView") AS traffic,
        (SELECT MIN("firstSeenAt") FROM "AppError") AS errors
    `,
  ]);

  const measuredBefore = (start: Date | null) => start !== null && start <= previous.start;
  const comparable = (metric: WeeklyMetric) =>
    metric === "errors"
      ? measuredBefore(since.errors)
      : !TRAFFIC_METRICS.includes(metric) || measuredBefore(since.traffic);

  return {
    from: current.start,
    to: new Date(current.end.getTime() - 1),
    metrics: METRICS.map((metric) => ({
      metric,
      current: current.values[metric],
      previous: comparable(metric) ? previous.values[metric] : null,
    })),
    sources: current.sources.slice(0, TOP_ROWS).map(({ key, visitors }) => ({ key, visitors })),
    games: current.games
      .filter((game) => game.started > 0)
      .slice(0, TOP_ROWS)
      .map(({ kind, started }) => ({ kind, started })),
    trafficSince: since.traffic && since.traffic > current.start ? since.traffic : null,
  };
}
