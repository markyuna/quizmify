import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, History } from "lucide-react";

import DashboardCard from "@/components/dashboard/DashboardCard";
import { loadSection } from "@/components/dashboard/loadSection";
import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";
import { MISTAKES_TOPIC } from "@/lib/share";
import { cn } from "@/lib/utils";

const RECENT_COUNT = 3;

function scoreTone(score: number) {
  if (score >= 80) return "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300";
  if (score >= 50) return "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300";
  return "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300";
}

/** The last few quizzes; /history has the rest. */
export default async function RecentQuizzes({ userId }: { userId: string }) {
  const [t, tHistory, locale] = await Promise.all([
    getTranslations("Dashboard"),
    getTranslations("HistoryComponent"),
    getRequestLocale(),
  ]);
  const attempts = await loadSection("recent quizzes", () =>
    prisma.attempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: RECENT_COUNT,
      select: {
        id: true,
        score: true,
        createdAt: true,
        correctAnswers: true,
        totalQuestions: true,
        game: { select: { id: true, topic: true } },
      },
    })
  );
  if (!attempts || attempts.length === 0) return null;

  const dateFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });

  return (
    <DashboardCard
      icon={History}
      iconClassName="text-emerald-500"
      title={t("recentQuizzes")}
      aside={
        <Link
          href="/history"
          className="group -my-1 inline-flex items-center gap-1 rounded-xl px-2 py-1.5 font-semibold text-violet-700 transition hover:bg-violet-100 active:scale-95 dark:text-violet-300 dark:hover:bg-violet-500/15"
        >
          {t("seeAll")}
          <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      }
    >
      <ul className="space-y-2">
        {attempts.map((attempt) => {
          const topic = attempt.game?.topic;
          const row = (
            <>
              <span
                className={cn(
                  "flex h-11 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-black tabular-nums",
                  scoreTone(attempt.score)
                )}
              >
                {attempt.score}%
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                  {topic === MISTAKES_TOPIC ? t("practiceMistakes") : topic || tHistory("untitledQuiz")}
                </span>
                <span className="block text-xs leading-4 text-slate-600 dark:text-slate-300">
                  {tHistory("correctCount", { correct: attempt.correctAnswers, total: attempt.totalQuestions })} ·{" "}
                  {dateFormat.format(attempt.createdAt)}
                </span>
              </span>
            </>
          );
          const rowClass = "flex items-center gap-3 rounded-2xl border border-slate-200/80 p-2 dark:border-white/10";

          return (
            <li key={attempt.id}>
              {attempt.game ? (
                <Link href={`/statistics/${attempt.game.id}`} className={cn("card-lift", rowClass)}>
                  {row}
                </Link>
              ) : (
                <div className={rowClass}>{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </DashboardCard>
  );
}
