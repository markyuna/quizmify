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

/** UTC timestamp the range starts at: a local midnight, today included. */
export function rangeStartSql(range: AdminRange, timeZone: string): Prisma.Sql {
  if (range === "all") return Prisma.sql`'-infinity'::timestamp`;
  return Prisma.sql`(
    (date_trunc('day', now() AT TIME ZONE ${timeZone}) - ${RANGE_DAYS[range] - 1} * interval '1 day')
    AT TIME ZONE ${timeZone} AT TIME ZONE 'UTC'
  )`;
}

/** The admin's own timezone, as captured by TimezoneSync. */
export async function getAdminTimeZone(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { timezone: true } });
  return timeZoneSchema.parse(user?.timezone ?? "UTC");
}
