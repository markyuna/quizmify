import { prisma } from "@/lib/db";
import type { ErrorSource } from "@/lib/errors/report";
import type { Period } from "./range";

const MAX_ROWS = 100;

export type AppErrorRow = {
  fingerprint: string;
  source: ErrorSource;
  scope: string;
  name: string;
  message: string;
  count: number;
  firstSeenAt: Date;
  lastSeenAt: Date;
};

/** Distinct errors of the period, most recent first. */
export async function getErrorRows({ start, end }: Period): Promise<AppErrorRow[]> {
  return prisma.$queryRaw<AppErrorRow[]>`
    SELECT fingerprint, source, scope, name,
      -- Numbers don't count as a difference, so the text may vary a little.
      (array_agg(message ORDER BY "lastSeenAt" DESC))[1] AS message,
      SUM(count)::int AS count, MIN("firstSeenAt") AS "firstSeenAt", MAX("lastSeenAt") AS "lastSeenAt"
    FROM "AppError"
    WHERE "lastSeenAt" >= ${start} AND "firstSeenAt" < ${end}
    GROUP BY fingerprint, source, scope, name
    ORDER BY "lastSeenAt" DESC
    LIMIT ${MAX_ROWS}
  `;
}
