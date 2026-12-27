"use client";

import * as React from "react";
import { Check, Cloud, Heart, Star, X, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

type PartyOptionsProps = {
  options: string[];
  correctAnswer: string;
  selectedAnswer: string | null;
  isRevealed: boolean;
  onSelect: (option: string) => void;
};

/** Text on each colour keeps a contrast of 4.5 or more. */
const OPTION_THEMES = [
  { Icon: Star, className: "bg-violet-600 text-white" },
  { Icon: Cloud, className: "bg-cyan-700 text-white" },
  { Icon: Zap, className: "bg-amber-400 text-slate-950" },
  { Icon: Heart, className: "bg-rose-600 text-white" },
];

const ENTRANCE_STEP_MS = 60;

/** The answers as big coloured keys, two per row on every screen. */
export default function PartyOptions({
  options,
  correctAnswer,
  selectedAnswer,
  isRevealed,
  onSelect,
}: PartyOptionsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
      {options.map((option, index) => {
        const { Icon, className } = OPTION_THEMES[index % OPTION_THEMES.length];
        const isCorrect = isRevealed && option === correctAnswer;
        const isWrongChoice = isRevealed && option === selectedAnswer && !isCorrect;
        const ShownIcon = isCorrect ? Check : isWrongChoice ? X : Icon;

        return (
          <button
            key={`${option}-${index}`}
            type="button"
            disabled={isRevealed}
            onClick={() => onSelect(option)}
            style={isRevealed ? undefined : { animationDelay: `${index * ENTRANCE_STEP_MS}ms` }}
            className={cn(
              "flex min-h-22 flex-col items-center justify-center gap-1 rounded-2xl px-2 pb-3 pt-2 text-center sm:min-h-28 sm:gap-1.5 sm:px-4",
              // The darker lower edge is what makes it look like a key.
              "shadow-[inset_0_-5px_0_rgb(0_0_0/0.18)] transition-[translate,box-shadow,opacity,filter] duration-150",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              className,
              !isRevealed &&
                "animate-result-in motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.5 active:shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)]",
              isCorrect && "ring-4 ring-emerald-500 ring-offset-2 ring-offset-background",
              isCorrect && option === selectedAnswer && "animate-answer-pop",
              isWrongChoice && "animate-answer-shake",
              isRevealed && !isCorrect && !isWrongChoice && "opacity-40"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                isCorrect && "animate-mark-in bg-white text-emerald-700",
                isWrongChoice && "animate-mark-in bg-white text-rose-600"
              )}
            >
              <ShownIcon
                className={isCorrect || isWrongChoice ? "h-4 w-4" : "h-5 w-5 fill-current"}
                strokeWidth={isCorrect || isWrongChoice ? 4 : 2}
              />
            </span>
            <span className="hyphens-auto text-sm font-bold leading-tight [overflow-wrap:anywhere] sm:text-lg">
              {option}
            </span>
          </button>
        );
      })}
    </div>
  );
}
