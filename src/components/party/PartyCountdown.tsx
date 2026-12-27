"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { playPartySound } from "@/lib/partySounds";

type PartyCountdownProps = {
  secondsPerQuestion: number;
  /** Going on with a game that was reloaded. */
  isResuming: boolean;
  onDone: () => void;
};

const COUNT_FROM = 3;
const STEP_MS = 850;

/** "3, 2, 1" before the clock of the first question starts. */
export default function PartyCountdown({ secondsPerQuestion, isResuming, onDone }: PartyCountdownProps) {
  const t = useTranslations("PartyMode");
  const [count, setCount] = React.useState(COUNT_FROM);
  const done = React.useRef(onDone);

  React.useEffect(() => {
    done.current = onDone;
  });

  React.useEffect(() => {
    playPartySound("tick");
    const timeout = setTimeout(() => {
      if (count > 1) {
        setCount(count - 1);
      } else {
        playPartySound("go");
        done.current();
      }
    }, STEP_MS);
    return () => clearTimeout(timeout);
  }, [count]);

  return (
    <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-slate-200/80 bg-white/80 p-5 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
      <h1 className="text-balance text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {t(isResuming ? "resuming" : "getReady")}
      </h1>
      <span
        key={count}
        aria-hidden="true"
        className="animate-mark-in bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 bg-clip-text px-6 text-8xl font-black leading-none tabular-nums text-transparent"
      >
        {count}
      </span>
      <p className="max-w-xs text-pretty text-sm text-slate-600 dark:text-slate-300">
        {t("rules", { seconds: secondsPerQuestion })}
      </p>
    </div>
  );
}
