import type { ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { MISTAKES_TOPIC } from "@/lib/share";
import { cn } from "@/lib/utils";

function scoreTone(score: number) {
  if (score >= 80) return "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300";
  if (score >= 50) return "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300";
  return "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300";
}

type QuizAttemptRowProps = {
  attempt: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    /** Null when the quiz itself is gone. */
    game: { id: string; topic: string } | null;
  };
  /** After the correct answers: the date, the time it took… */
  details: string[];
  /** A button of its own at the end of the row. */
  aside?: ReactNode;
};

/** A finished quiz, linking to its statistics. */
export default function QuizAttemptRow({ attempt, details, aside }: QuizAttemptRowProps) {
  const t = useTranslations("HistoryComponent");
  const tDashboard = useTranslations("Dashboard");
  const { game, score, correctAnswers, totalQuestions } = attempt;

  const summary = (
    <>
      <span
        className={cn(
          "flex h-11 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-black tabular-nums",
          scoreTone(score)
        )}
      >
        {score}%
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
          {game?.topic === MISTAKES_TOPIC ? tDashboard("practiceMistakes") : game?.topic || t("untitledQuiz")}
        </span>
        <span className="block text-xs leading-4 text-slate-600 dark:text-slate-300">
          {[t("correctCount", { correct: correctAnswers, total: totalQuestions }), ...details].join(" · ")}
        </span>
      </span>
    </>
  );
  const summaryClass = "flex min-w-0 flex-1 items-center gap-3 rounded-xl";

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-2xl border border-slate-200/80 p-2 dark:border-white/10",
        game && (aside ? "transition-colors hover:bg-violet-50 dark:hover:bg-violet-500/10" : "card-lift")
      )}
    >
      {game ? (
        <Link href={`/statistics/${game.id}`} className={summaryClass}>
          {summary}
        </Link>
      ) : (
        <div className={summaryClass}>{summary}</div>
      )}
      {aside}
    </div>
  );
}
