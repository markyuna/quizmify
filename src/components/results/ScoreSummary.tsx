"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { CheckCircle2, Timer } from "lucide-react";

import CountUp from "@/components/CountUp";
import { cn, formatClock } from "@/lib/utils";

type ScoreSummaryProps = {
  eyebrow: string;
  topic: string;
  /** 0-100. */
  score: number;
  correct: number;
  total: number;
  seconds: number;
  /** What to do next, below the score in the same card. */
  children?: React.ReactNode;
};

const RADIUS = 42;

function scoreTone(score: number) {
  if (score >= 80) return { text: "text-emerald-600 dark:text-emerald-400", ring: "stroke-emerald-500", emoji: "🏆" };
  if (score >= 50) return { text: "text-amber-600 dark:text-amber-400", ring: "stroke-amber-500", emoji: "👍" };
  return { text: "text-rose-600 dark:text-rose-400", ring: "stroke-rose-500", emoji: "💪" };
}

/** A finished quiz's score, on the result screen and on /statistics/[gameId]. */
export default function ScoreSummary({ eyebrow, topic, score, correct, total, seconds, children }: ScoreSummaryProps) {
  const t = useTranslations("MCQ");
  const reduceMotion = useReducedMotion();
  const tone = scoreTone(score);

  return (
    <section className="@container rounded-[1.75rem] border border-slate-200/80 bg-white/80 p-4 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-none sm:p-5">
      <div className="flex items-center gap-4">
        <div role="img" aria-label={`${t("score")}: ${score}%`} className="relative h-24 w-24 shrink-0 @md:h-28 @md:w-28">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="9" className="stroke-slate-200 dark:stroke-white/10" />
            {score > 0 && (
              <motion.circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                className={tone.ring}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: score / 100 }}
                transition={{ duration: reduceMotion ? 0 : 1.2, ease: "easeOut" }}
              />
            )}
          </svg>
          <span
            aria-hidden="true"
            className={cn("absolute inset-0 flex items-center justify-center text-2xl font-black tabular-nums", tone.text)}
          >
            <CountUp value={score} />%
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
            {eyebrow} <span aria-hidden="true">{tone.emoji}</span>
          </p>
          <h1 className="mt-1 text-lg font-black leading-tight text-slate-900 [overflow-wrap:anywhere] dark:text-white @md:text-2xl">
            {topic}
          </h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
              <span className="sr-only">{t("correct")}</span>
              <span className="tabular-nums">
                {correct}/{total}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Timer className="h-4 w-4 shrink-0 text-cyan-500" aria-hidden="true" />
              <span className="sr-only">{t("time")}</span>
              <span className="tabular-nums">{formatClock(seconds)}</span>
            </span>
          </div>
        </div>
      </div>

      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
