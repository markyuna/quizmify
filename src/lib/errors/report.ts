import { after } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { errorFingerprint, summarizeError } from "./sanitize";

export type ErrorSource = "server" | "browser";

/** Stated in the privacy policy (src/content/legal/confidentialite.ts, section 7). */
export const ERROR_RETENTION_DAYS = 90;

/**
 * Distinct errors kept per day. The browser ones come from a public endpoint,
 * so a flood of made-up errors must not fill the table; it can't crowd out
 * the server ones either, which have their own limit.
 */
const MAX_DISTINCT_PER_DAY: Record<ErrorSource, number> = { server: 300, browser: 50 };

/**
 * Same rule as traffic (previews and local dev share the production
 * database), including its TRAFFIC_COLLECT override for throwaway databases.
 * Not during `next build`, which also runs with VERCEL_ENV=production.
 */
export function isErrorReportingEnabled(): boolean {
  if (process.env.NEXT_PHASE === "phase-production-build") return false;
  return process.env.VERCEL_ENV === "production" || process.env.TRAFFIC_COLLECT === "1";
}

/**
 * Stores one occurrence and alerts the admins if it's the first of the day.
 * Never throws. Needs the database: an outage of the database itself leaves
 * its trace in Vercel's logs only.
 */
export async function recordError(source: ErrorSource, scope: string, error: unknown): Promise<void> {
  try {
    if (!isErrorReportingEnabled()) return;
    const summary = summarizeError(error);
    if (!summary) return;

    const place = scope.slice(0, 160);
    const fingerprint = errorFingerprint(source, place, summary);
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      WITH clock AS (SELECT now() AT TIME ZONE 'UTC' AS now_utc)
      INSERT INTO "AppError" (fingerprint, day, source, scope, name, message, count, "firstSeenAt", "lastSeenAt")
      SELECT ${fingerprint}, now_utc::date, ${source}, ${place}, ${summary.name}, ${summary.message}, 1, now_utc, now_utc
      FROM clock
      WHERE EXISTS (SELECT 1 FROM "AppError" WHERE fingerprint = ${fingerprint} AND day = now_utc::date)
         OR (SELECT COUNT(*) FROM "AppError" WHERE day = now_utc::date AND source = ${source})
            < ${MAX_DISTINCT_PER_DAY[source]}
      ON CONFLICT (fingerprint, day) DO UPDATE
      SET count = "AppError".count + 1, "lastSeenAt" = EXCLUDED."lastSeenAt"
      RETURNING count
    `;
    if (rows[0]?.count !== 1) return;

    // Loaded on demand: most requests never need it, and email.ts, which it
    // uses, reports its own failures here.
    const { alertNewError } = await import("@/lib/adminAlerts");
    await alertNewError({ source, scope: place, ...summary });
  } catch (failure) {
    console.error("[errors] not recorded", failure);
  }
}

const reported = new WeakSet<object>();

/**
 * Logs a caught error and records it for /admin/errors once the response is
 * sent. Errors nobody catches get there on their own (src/instrumentation.ts).
 * An error reported where it happened isn't counted again by the route that
 * catches it. `details` only go to the log, so they may hold ids.
 */
export function reportError(scope: string, error: unknown, ...details: unknown[]): void {
  console.error(`[${scope}]`, error, ...details);

  if (typeof error === "object" && error !== null) {
    if (reported.has(error)) return;
    reported.add(error);
  }

  const record = () => recordError("server", scope, error);
  try {
    after(record);
  } catch {
    // Not in a request (or inside a cached function, where after() throws).
    void record();
  }
}

/**
 * For a route's outer catch, where a ZodError or SyntaxError means the
 * request itself was malformed: logged, but not worth an alert. Failures to
 * parse what an AI model returned are reported where that call is made.
 */
export function reportRouteError(scope: string, error: unknown, ...details: unknown[]): void {
  if (error instanceof z.ZodError || error instanceof SyntaxError) {
    console.error(`[${scope}]`, error, ...details);
    return;
  }
  reportError(scope, error, ...details);
}

/** Deletes errors past the retention period announced to visitors. */
export async function purgeOldErrors(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - ERROR_RETENTION_DAYS * 86_400_000);
  return (await prisma.appError.deleteMany({ where: { day: { lt: cutoff } } })).count;
}
