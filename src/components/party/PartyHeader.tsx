"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Trophy } from "lucide-react";

import CountUp from "@/components/CountUp";
import PartySoundButton from "@/components/party/PartySoundButton";
import QuizProgress from "@/components/quiz-play/QuizProgress";
import { cn } from "@/lib/utils";

type PartyHeaderProps = {
  topic: string;
  /** On phones the clock, the question and the answers need the room. */
  hideTopicOnPhones: boolean;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  streak: number;
  results: boolean[];
};

/** Below this, "in a row" means nothing. */
const MIN_STREAK_SHOWN = 2;

export default function PartyHeader({
  topic,
  hideTopicOnPhones,
  questionIndex,
  totalQuestions,
  score,
  streak,
  results,
}: PartyHeaderProps) {
  const t = useTranslations("PartyMode");
  const tQuiz = useTranslations("MCQ");

  return (
    <div className="rounded-[1.5rem] border border-slate-200/80 bg-white/80 px-3.5 py-2.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:px-4 sm:py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 self-center">
          <p
            className={cn(
              "text-xs font-medium leading-4 text-slate-500 [overflow-wrap:anywhere] dark:text-slate-400",
              hideTopicOnPhones && "max-sm:hidden"
            )}
          >
            {topic}
          </p>
          <p className="text-sm font-bold leading-5 text-slate-900 dark:text-white">
            {tQuiz("question")} {questionIndex + 1}
            <span className="font-normal text-slate-500 dark:text-slate-400"> / {totalQuestions}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {streak >= MIN_STREAK_SHOWN && (
            // Remounted on every right answer so the pop animation replays.
            <span
              key={streak}
              className="animate-answer-pop flex h-9 items-center gap-1 rounded-xl bg-orange-100 px-2 text-sm font-bold tabular-nums text-orange-800 dark:bg-orange-500/20 dark:text-orange-200"
            >
              <span aria-hidden="true">🔥</span>
              <span className="sr-only">{t("streakLabel")}</span>
              {streak}
            </span>
          )}
          <span className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 text-sm font-bold tabular-nums text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white">
            <Trophy className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span className="sr-only">{t("pointsLabel")}</span>
            <CountUp value={score} duration={0.6} immediate />
          </span>
          <PartySoundButton />
        </div>
      </div>

      <div className="mt-2">
        <QuizProgress
          label={tQuiz("question")}
          questionIndex={questionIndex}
          totalQuestions={totalQuestions}
          results={results}
        />
      </div>
    </div>
  );
}
