"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { playPartySound } from "@/lib/partySounds";
import { cn } from "@/lib/utils";

type PartyTimerProps = {
  startedAt: number;
  limitMs: number;
  /** Set once the question is answered: the clock stops there. */
  responseTimeMs: number | null;
};

const REFRESH_MS = 200;
const URGENT_SECONDS = 5;
const TICKING_SECONDS = 3;

/** Mount one per question. It only shows the time: usePartyGame ends the question. */
export default function PartyTimer({ startedAt, limitMs, responseTimeMs }: PartyTimerProps) {
  const t = useTranslations("MCQ");
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const isRunning = responseTimeMs === null;

  React.useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => setElapsedMs(Math.min(limitMs, Date.now() - startedAt)), REFRESH_MS);
    return () => clearInterval(interval);
  }, [isRunning, limitMs, startedAt]);

  const remainingMs = limitMs - (responseTimeMs ?? elapsedMs);
  const seconds = Math.ceil(remainingMs / 1000);
  const isUrgent = seconds <= URGENT_SECONDS;

  React.useEffect(() => {
    if (isRunning && seconds > 0 && seconds <= TICKING_SECONDS) playPartySound("tick");
  }, [isRunning, seconds]);

  return (
    <div role="timer" aria-label={`${t("timeLeft")}: ${seconds} s`} className="flex items-center gap-2.5 px-1">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <div
          className={cn(
            "h-full origin-left rounded-full transition-transform duration-200 ease-linear",
            isUrgent ? "bg-rose-500" : "bg-gradient-to-r from-violet-500 to-cyan-500"
          )}
          style={{ transform: `scaleX(${remainingMs / limitMs})` }}
        />
      </div>
      <span
        // Remounted every second so the pop replays while time runs out.
        key={isUrgent ? seconds : "calm"}
        aria-hidden="true"
        className={cn(
          "w-7 text-right text-xl font-black leading-7 tabular-nums",
          isUrgent ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white",
          isUrgent && isRunning && "animate-answer-pop"
        )}
      >
        {seconds}
      </span>
    </div>
  );
}
