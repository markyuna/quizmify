import Link from "@/components/LocaleLink";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Flame } from "lucide-react";

import type { DailyChallengeSpotlight } from "@/lib/community";
import { formatRelativeTime } from "@/lib/relativeTime";
import { cn } from "@/lib/utils";

/**
 * Daily-challenge card beside the homepage community figures: today's topic,
 * the score of the most recent player (when there is one) and a call to
 * action. Presentational -- the data comes from getDailyChallengeSpotlight()
 * in CommunitySection.
 *
 * The CTA always points at /daily-challenge: that page already redirects
 * anonymous visitors to /login and shows the "already played" result to
 * players who finished, so the card needs no per-user query.
 */
export default async function DailyChallengeBand({
  spotlight,
  className,
}: {
  spotlight: DailyChallengeSpotlight | null;
  className?: string;
}) {
  const t = await getTranslations("CommunitySection");
  const locale = await getLocale();

  const last = spotlight?.lastPlayer ?? null;
  const lastLine = last
    ? t("dailyChallengeLastScore", {
        player: last.name ?? t("activityAnonymousPlayer"),
        score: last.score,
        ago: formatRelativeTime(last.playedAt, new Date().toISOString(), locale),
      })
    : t("dailyChallengeBeFirst");

  return (
    <div
      className={cn(
        "relative isolate flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-amber-300/60 bg-gradient-to-br from-amber-50 via-white to-rose-50 p-4 shadow-sm dark:border-amber-400/20 dark:from-amber-500/15 dark:via-white/5 dark:to-rose-500/15 sm:flex-row sm:items-center sm:p-5 lg:flex-col lg:items-stretch",
        className
      )}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 -z-10 h-32 w-32 rounded-full bg-amber-400/25 blur-3xl"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
          <Flame className="h-4 w-4 shrink-0 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
          {t("dailyChallengeBadge")}
        </p>
        {spotlight && (
          <p className="mt-1.5 line-clamp-3 text-lg font-bold leading-6 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
            {spotlight.topic}
          </p>
        )}
        <p className="mt-1 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
          {lastLine}
          {last && <span className="font-semibold"> {t("dailyChallengeBeat")}</span>}
        </p>
      </div>
      <Link
        href="/daily-challenge"
        className="card-lift sheen group inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-500/20"
      >
        {t("dailyChallengePlay")}
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
