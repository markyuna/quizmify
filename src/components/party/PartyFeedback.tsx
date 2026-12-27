"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getStreakMultiplier, PARTY_CORRECT_REVEAL_MS, type PartyAnswer } from "@/lib/partyMode";

type PartyFeedbackProps = {
  answer: PartyAnswer;
  /** Right answers in a row, this one included. */
  streak: number;
  correctAnswer: string;
  explanation: string | null;
  isLastQuestion: boolean;
  /** The next question comes by itself. */
  advancesAlone: boolean;
  /** The next questions are being prepared, or couldn't be. */
  waiting: "loading" | "failed" | null;
  onNext: () => void;
  onRetry: () => void;
  onFinishHere: () => void;
};

const BOX_CLASS =
  "animate-result-in scroll-mb-[calc(var(--bottom-bar-height)+1rem)] rounded-2xl border px-4 py-3 text-sm leading-6 sm:scroll-mb-24";
const WRONG_CLASS =
  "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100";
const RIGHT_CLASS =
  "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100";

/** What an answer brought, and the way to the next question. */
export default function PartyFeedback({
  answer,
  streak,
  correctAnswer,
  explanation,
  isLastQuestion,
  advancesAlone,
  waiting,
  onNext,
  onRetry,
  onFinishHere,
}: PartyFeedbackProps) {
  const t = useTranslations("PartyMode");
  const tQuiz = useTranslations("MCQ");
  const boxRef = React.useRef<HTMLDivElement>(null);
  const nextRef = React.useRef<HTMLButtonElement>(null);
  const nextLabel = isLastQuestion ? t("seeResult") : tQuiz("nextQuestion");

  // The answer that was pressed is disabled now: keep the keyboard on the way forward.
  React.useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    boxRef.current?.scrollIntoView({ behavior, block: "nearest" });
  }, [waiting]);

  if (waiting === "failed") {
    return (
      <div ref={boxRef} role="alert" className={`${BOX_CLASS} ${WRONG_CLASS}`}>
        <p className="font-semibold">{tQuiz("unableToLoadNextQuestions")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button ref={nextRef} onClick={onRetry}>
            {t("retry")}
          </Button>
          <Button variant="outline" onClick={onFinishHere}>
            {t("finishHere")}
          </Button>
        </div>
      </div>
    );
  }

  if (waiting === "loading") {
    return (
      <div
        ref={boxRef}
        role="status"
        className={`${BOX_CLASS} flex items-center justify-center gap-2 border-slate-200 bg-white/80 font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200`}
      >
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        {tQuiz("loadingNextQuestions")}
      </div>
    );
  }

  if (answer.isCorrect) {
    return (
      <div ref={boxRef} className={`${BOX_CLASS} ${RIGHT_CLASS} flex items-center justify-between gap-3`}>
        <div role="status" className="min-w-0">
          <p className="text-2xl font-black leading-7 tabular-nums">{t("pointsWon", { points: answer.points })}</p>
          <p className="font-semibold">
            {streak >= 2 && !isLastQuestion
              ? t("streakBonus", { count: streak, multiplier: getStreakMultiplier(streak) })
              : t("correct")}
          </p>
        </div>
        <button
          ref={nextRef}
          type="button"
          onClick={onNext}
          aria-label={nextLabel}
          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400 motion-safe:active:scale-95"
        >
          {advancesAlone && (
            <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle
                cx="24"
                cy="24"
                r="21"
                fill="none"
                strokeWidth="3"
                pathLength="1"
                className="animate-ring-fill stroke-emerald-300"
                style={{ animationDuration: `${PARTY_CORRECT_REVEAL_MS}ms` }}
              />
            </svg>
          )}
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <>
      <div ref={boxRef} role="status" className={`${BOX_CLASS} ${WRONG_CLASS}`}>
        {answer.selectedAnswer === null && <p className="font-semibold">⏱️ {tQuiz("timeUp")}</p>}
        <p>
          {tQuiz("correctAnswerLabel")} <span className="font-semibold">{correctAnswer}</span>
        </p>
        {explanation && (
          <p className="mt-1 text-slate-700 dark:text-slate-200">
            <span className="font-semibold">{tQuiz("explanationLabel")}</span> {explanation}
          </p>
        )}
      </div>

      {/* Pinned to the bottom edge on phones, under the explanation from sm:. */}
      <div
        data-bottom-bar="sm"
        className="fixed inset-x-0 bottom-0 z-40 h-[var(--bottom-bar-height)] border-t border-slate-200/80 bg-white/90 px-4 pt-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 sm:static sm:flex sm:h-auto sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:dark:bg-transparent"
      >
        <Button
          ref={nextRef}
          onClick={onNext}
          className="h-13 w-full bg-none bg-violet-600 text-base font-bold sm:h-12 sm:w-auto sm:px-8"
        >
          {nextLabel}
          <ChevronRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </>
  );
}
