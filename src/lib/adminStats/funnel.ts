import { getAdminUserIds } from "@/lib/adminIds";
import { prisma } from "@/lib/db";
import type { FunnelEvent } from "@/lib/traffic/config";
import { TRAFFIC_NONE } from "@/lib/traffic/types";
import { rangePeriod, type AdminRange, type Period } from "./range";

export const ACQUISITION_STEPS = ["visitors", "guestStart", "guestFinish", "signup", "firstGame"] as const;
export const UPGRADE_STEPS = ["upgrade", "checkout"] as const;
export type FunnelStep = (typeof ACQUISITION_STEPS)[number] | (typeof UPGRADE_STEPS)[number];

export type FunnelCounts = Record<FunnelStep, number>;
export type FunnelRow = FunnelCounts & { key: string };

export type FunnelReport = {
  total: FunnelCounts;
  sources: FunnelRow[];
  campaigns: FunnelRow[];
  /** When the first step was ever recorded, null if none was. */
  recordingSince: Date | null;
  /** Pro payments ever completed. Stripe confirms them, not the visitor. */
  payments: number;
};

const MAX_ROWS = 50;
const EMPTY: FunnelCounts = {
  visitors: 0,
  guestStart: 0,
  guestFinish: 0,
  signup: 0,
  firstGame: 0,
  upgrade: 0,
  checkout: 0,
};

/**
 * How many visitors reached each step. A visitor is one person on one day
 * (the hash changes daily), so steps taken on different days aren't joined.
 * Bots are left out, and so are visitors who never interacted, as in the
 * traffic dashboard's default view.
 *
 * Steps are counted on their own rather than as a strict sequence: signing up
 * without playing as a guest first is a normal path. The source and campaign
 * are the first known ones of the day.
 */
export async function countFunnel({ start, end }: Period): Promise<Pick<FunnelReport, "total" | "sources" | "campaigns">> {
  const event = (name: FunnelEvent) => name;

  const rows = await prisma.$queryRaw<Array<FunnelRow & { dimension: "total" | "source" | "campaign" }>>`
    WITH bounds AS (
      SELECT ${start} AS period_start, ${end} AS period_end
    ), visitors AS (
      SELECT "visitorHash",
        (array_agg(source ORDER BY source IS NULL, "createdAt"))[1] AS source,
        (array_agg("utmCampaign" ORDER BY "utmCampaign" IS NULL, "createdAt"))[1] AS campaign,
        bool_or("interacted") AS interacted,
        bool_or(path = '/upgrade') AS upgrade
      FROM "TrafficPageView", bounds
      WHERE "createdAt" >= period_start AND "createdAt" < period_end
      GROUP BY "visitorHash"
      HAVING NOT bool_or("isBot")
    ), events AS (
      SELECT "visitorHash", array_agg(name::text) AS names
      FROM "TrafficEvent", bounds
      -- Event times are cut to the hour.
      WHERE "createdAt" >= date_trunc('hour', period_start) AND "createdAt" < period_end
      GROUP BY "visitorHash"
    ), steps AS (
      SELECT source, campaign, upgrade, COALESCE(names, '{}') AS names
      FROM visitors LEFT JOIN events USING ("visitorHash")
      WHERE interacted OR names IS NOT NULL
    )
    SELECT d.dimension, COALESCE(d.key, ${TRAFFIC_NONE}) AS key,
      COUNT(*)::int AS visitors,
      -- A game left overnight and finished today was also started.
      (COUNT(*) FILTER (WHERE names && ARRAY[${event("guest_start")}, ${event("guest_finish")}]::text[]))::int AS "guestStart",
      (COUNT(*) FILTER (WHERE ${event("guest_finish")} = ANY(names)))::int AS "guestFinish",
      (COUNT(*) FILTER (WHERE ${event("signup")} = ANY(names)))::int AS signup,
      (COUNT(*) FILTER (WHERE names @> ARRAY[${event("signup")}, ${event("account_game")}]::text[]))::int AS "firstGame",
      (COUNT(*) FILTER (WHERE upgrade OR ${event("checkout")} = ANY(names)))::int AS upgrade,
      (COUNT(*) FILTER (WHERE ${event("checkout")} = ANY(names)))::int AS checkout
    FROM steps
    CROSS JOIN LATERAL (VALUES ('total', 'total'), ('source', source), ('campaign', campaign)) AS d(dimension, key)
    WHERE NOT (d.dimension = 'campaign' AND d.key IS NULL)
    GROUP BY 1, 2
    ORDER BY visitors DESC, key
  `;

  const pick = (dimension: string) => rows.filter((row) => row.dimension === dimension).slice(0, MAX_ROWS);
  return { total: pick("total")[0] ?? EMPTY, sources: pick("source"), campaigns: pick("campaign") };
}

export async function getFunnelReport(range: AdminRange, timeZone: string): Promise<FunnelReport> {
  const [counts, [since], payments] = await Promise.all([
    countFunnel(rangePeriod(range, timeZone)),
    prisma.$queryRaw<Array<{ first: Date | null }>>`SELECT MIN("createdAt") AS first FROM "TrafficEvent"`,
    prisma.user.count({ where: { stripePaymentId: { not: null }, id: { notIn: getAdminUserIds() } } }),
  ]);

  return { ...counts, recordingSince: since.first, payments };
}
