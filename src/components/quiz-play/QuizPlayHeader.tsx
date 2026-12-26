"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Timer, Trophy } from "lucide-react";

import { cn, formatClock } from "@/lib/utils";

type QuizPlayHeaderProps = {
  topic: string;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  elapsedSeconds: number;
  /** One entry per answered question, in question order. */
  results: (boolean | undefined)[];
  /** Timed mode only. `active` is false once the question is answered. */
  timeLeft: { remainingMs: number; limitMs: number; active: boolean } | null;
  /** The live Neurons badge, when the game earns any. */
  neuronsBadge?: React.ReactNode;
};

/** Everything about the game in progress, in one card: topic, question number, score, time and progress. */
export default function QuizPlayHeader({
  topic,
  questionIndex,
  totalQuestions,
  score,
  elapsedSeconds,
  results,
  timeLeft,
  neuronsBadge,
}: QuizPlayHeaderProps) {
  const t = useTranslations("MCQ");

  return (
    <div className="mb-3 rounded-[1.5rem] border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
      <p className="text-xs font-medium leading-4 text-slate-500 [overflow-wrap:anywhere] dark:text-slate-400">
        {topic}
      </p>

      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {t("question")} {questionIndex + 1}
          <span className="font-normal text-slate-500 dark:text-slate-400"> / {totalQuestions}</span>
        </p>

        <div className="flex items-center gap-1.5">
          {neuronsBadge}
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 dark:border-white/10 dark:bg-white/5">
            <Trophy className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span className="sr-only">{t("score")}</span>
            {/* Remounted on every point so the pop animation replays. */}
            <span
              key={score}
              className={cn(
                "text-sm font-bold tabular-nums text-slate-900 dark:text-white",
                score > 0 && "animate-answer-pop"
              )}
            >
              {score}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50 px-2 py-1 dark:border-cyan-500/20 dark:bg-cyan-500/10">
            <Timer className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" aria-hidden="true" />
            <span className="sr-only">{t("time")}</span>
            <span className="text-sm font-bold tabular-nums text-cyan-700 dark:text-cyan-200">
              {formatClock(elapsedSeconds)}
            </span>
          </div>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={t("question")}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-valuenow={questionIndex + 1}
        className="mt-2.5 flex gap-1"
      >
        {Array.from({ length: totalQuestions }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 min-w-0 flex-1 rounded-full transition-colors duration-300",
              results[index] === true
                ? "bg-emerald-500"
                : results[index] === false
                  ? "bg-rose-500"
                  : index === questionIndex
                    ? "bg-gradient-to-r from-violet-500 to-cyan-500"
                    : "bg-slate-200 dark:bg-white/10"
            )}
          />
        ))}
      </div>

      {timeLeft && (
        // Kept in place (just hidden) once answered, so the question below doesn't jump.
        <div className={cn("mt-2.5 flex items-center gap-2.5", !timeLeft.active && "invisible")}>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-amber-200/60 dark:bg-amber-500/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500 transition-[width] duration-200 ease-linear"
              style={{ width: `${Math.max(0, Math.min(100, (timeLeft.remainingMs / timeLeft.limitMs) * 100))}%` }}
            />
          </div>
          <span className="w-8 text-right text-xs font-bold tabular-nums text-amber-700 dark:text-amber-300">
            <span className="sr-only">{t("timeLeft")} </span>
            {Math.ceil(timeLeft.remainingMs / 1000)}s
          </span>
        </div>
      )}
    </div>
  );
}
