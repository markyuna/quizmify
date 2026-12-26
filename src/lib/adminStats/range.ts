import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { timeZoneSchema } from "@/lib/traffic/query";

export const ADMIN_RANGES = ["7d", "30d", "90d", "12m", "all"] as const;
export type AdminRange = (typeof ADMIN_RANGES)[number];

const RANGE_DAYS: Record<Exclude<AdminRange, "all">, number> = { "7d": 7, "30d": 30, "90d": 90, "12m": 365 };

/** Lenient on purpose: the URL is hand-editable, bad values mean the default. */
export function parseAdminRange(value: string | string[] | undefined, fallback: AdminRange): AdminRange {
  return ADMIN_RANGES.find((range) => range === value) ?? fallback;
}

/** UTC timestamps, `end` excluded. */
export type Period = { start: Prisma.Sql; end: Prisma.Sql };

/** Local midnight `daysAgo` days before today's, as a UTC timestamp. */
function localMidnight(daysAgo: number, timeZone: string): Prisma.Sql {
  return Prisma.sql`(
    (date_trunc('day', now() AT TIME ZONE ${timeZone}) - ${daysAgo} * interval '1 day')
    AT TIME ZONE ${timeZone} AT TIME ZONE 'UTC'
  )`;
}

/** Whole local days, today included. */
export function rangePeriod(range: AdminRange, timeZone: string): Period {
  return {
    start: range === "all" ? Prisma.sql`'-infinity'::timestamp` : localMidnight(RANGE_DAYS[range] - 1, timeZone),
    end: Prisma.sql`'infinity'::timestamp`,
  };
}

/** The 7 full local days before today (`weeksBack` 0), or the ones before those (1). */
export function weekPeriod(weeksBack: number, timeZone: string): Period {
  return {
    start: localMidnight(7 * (weeksBack + 1), timeZone),
    end: localMidnight(7 * weeksBack, timeZone),
  };
}

/** The admin's own timezone, as captured by TimezoneSync. */
export async function getAdminTimeZone(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { timezone: true } });
  return timeZoneSchema.parse(user?.timezone ?? "UTC");
}
