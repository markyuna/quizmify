import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Play, Swords } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import ExpandableList from "@/components/dashboard/ExpandableList";
import { loadSection } from "@/components/dashboard/loadSection";
import SectionHeading from "@/components/home/SectionHeading";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getRequestLocale } from "@/i18n/get-locale";
import { listPendingInvites } from "@/lib/challengeInvites";
import { listOwnChallenges, type OwnChallenge } from "@/lib/challenge";
import { cn } from "@/lib/utils";

const COLLAPSED_COUNT = 3;

/** The challenges friends sent this player, then those they sent and how their friends did. */
export default async function MyChallenges({ userId }: { userId: string }) {
  const [t, tChallenge, locale] = await Promise.all([
    getTranslations("Dashboard"),
    getTranslations("Challenge"),
    getRequestLocale(),
  ]);
  const [ownOrNull, receivedOrNull] = await Promise.all([
    loadSection("challenges", () => listOwnChallenges(userId, locale)),
    loadSection("challenge invites", () => listPendingInvites(userId, locale)),
  ]);
  const challenges = ownOrNull ?? [];
  const received = receivedOrNull ?? [];
  if (challenges.length === 0 && received.length === 0) return null;

  function describe({ correct, total, plays }: OwnChallenge): string {
    if (plays.length === 0) return t("challengeNobodyYet");
    if (plays.length > 1) {
      return t("challengeMany", { count: plays.length, beat: plays.filter((play) => play.correct > correct).length });
    }
    const [play] = plays;
    const outcome = play.correct < correct ? "won" : play.correct > correct ? "lost" : "tied";
    return t(`challengeOne.${outcome}`, {
      name: play.playerName ?? tChallenge("guestPlayer"),
      correct: play.correct,
      total,
    });
  }

  return (
    <section aria-labelledby="challenges-heading">
      <SectionHeading id="challenges-heading" icon={Swords} title={t("challengesTitle")} />
      <div className="space-y-2 sm:space-y-3">
        <ExpandableList
          limit={COLLAPSED_COUNT}
          className="grid gap-2 empty:hidden sm:gap-3"
          items={received.map(({ challenge, invitedBy }) => {
            const name = invitedBy.name ?? "Anonymous";
            return {
              id: challenge.id,
              node: (
                <Link
                  href={`/challenge/${challenge.id}`}
                  className={cn("card-lift group flex items-center gap-3 p-3 sm:p-4", DASHBOARD_CARD)}
                >
                  <Avatar className="h-11 w-11">
                    {invitedBy.image && <AvatarImage src={invitedBy.image} alt="" />}
                    <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                      {tChallenge("title", { name })}
                    </span>
                    <span className="block text-xs leading-4 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                      {challenge.topic} · {t("challengeToBeat", { correct: challenge.correct, total: challenge.total })}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-600 px-3 py-1.5 text-xs font-bold text-white">
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("challengePlay")}
                  </span>
                </Link>
              ),
            };
          })}
        />
        <ExpandableList
          limit={COLLAPSED_COUNT}
          className="grid gap-2 empty:hidden sm:gap-3"
          items={challenges.map((challenge) => ({
            id: challenge.id,
            // prefetch={false}: opening that page marks its results as seen.
            node: (
              <Link
                href={`/challenge/${challenge.id}`}
                prefetch={false}
                className={cn("card-lift group flex items-center gap-3 p-3 sm:p-4", DASHBOARD_CARD)}
              >
                <span className="flex h-11 min-w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 px-1.5 text-sm font-black tabular-nums text-violet-800 dark:bg-violet-500/15 dark:text-violet-200">
                  <span className="sr-only">{tChallenge("yourScore")}: </span>
                  {challenge.correct}/{challenge.total}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                    {challenge.topic}
                  </span>
                  <span className="block text-xs leading-4 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                    {describe(challenge)}
                  </span>
                </span>
                {challenge.newCount > 0 && (
                  <span className="shrink-0 rounded-full bg-fuchsia-600 px-2 py-0.5 text-xs font-bold text-white">
                    {t("challengeNew", { count: challenge.newCount })}
                  </span>
                )}
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ),
          }))}
        />
      </div>
    </section>
  );
}
