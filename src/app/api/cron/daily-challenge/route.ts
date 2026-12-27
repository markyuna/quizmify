import { after, NextResponse } from "next/server";

import { getOrCreateTodaysChallenge } from "@/lib/dailyChallenge";
import { sendAdminWeeklyReport } from "@/lib/adminWeeklyReport";
import { purgeOldErrors, reportError } from "@/lib/errors/report";
import { purgeOldPasswordResets } from "@/lib/passwordReset";
import { purgeOldTraffic } from "@/lib/traffic/collect";
import { LOCALES } from "@/i18n/locales";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Pre-warms today's daily challenge in every supported locale so the first
 * visitor of the day in any language doesn't wait on an OpenAI call. Not
 * load-bearing -- /api/daily-challenge already lazily creates the challenge
 * (per locale) on first access, so this is purely an optimization. Wired up
 * via vercel.json's `crons` entry; Vercel signs its own cron requests with
 * `Authorization: Bearer $CRON_SECRET` when that env var is set, so this
 * checks it when present.
 *
 * Also the daily slot for deleting data past its retention period
 * (unrelated, but it saves a cron entry). Runs in after() so neither job can
 * fail the other.
 */
export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  after(async () => {
    for (const purge of [purgeOldTraffic, purgeOldErrors, purgeOldPasswordResets]) {
      try {
        const purged = await purge();
        if (purged > 0) console.log(`[${purge.name}] deleted ${purged} expired rows`);
      } catch (error) {
        reportError("Cron: purge", error);
      }
    }
  });

  // Before the challenges: those wait on OpenAI and could use up the time limit.
  await sendAdminWeeklyReport(new Date());

  const challenges = await Promise.all(
    LOCALES.map((locale) => getOrCreateTodaysChallenge(locale))
  );

  return NextResponse.json({
    success: true,
    challenges: challenges.map((c) => ({ date: c.date, language: c.language, topic: c.topic })),
  });
}
