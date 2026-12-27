"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";

import type { QuizSubmitResult } from "@/components/results/QuizRewards";
import TrophyModal from "@/components/trophy/TrophyModal";

const LEVEL_UP_MS = 2200;

/** Shown over a result that has just been saved: the new level and the trophy won. */
export default function QuizCelebrations({ result }: { result: QuizSubmitResult }) {
  const t = useTranslations("MCQ");
  const [showLevelUp, setShowLevelUp] = React.useState(result.didLevelUp);
  const [showTrophy, setShowTrophy] = React.useState(result.trophyReason !== null);

  React.useEffect(() => {
    if (!showLevelUp) return;
    const timeout = window.setTimeout(() => setShowLevelUp(false), LEVEL_UP_MS);
    return () => window.clearTimeout(timeout);
  }, [showLevelUp]);

  return (
    <>
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 220, damping: 16 }}
              className="mx-4 w-full max-w-sm rounded-[2rem] border border-violet-300/20 bg-white/90 p-8 text-center shadow-[0_30px_80px_-20px_rgba(139,92,246,0.5)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/90"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 text-3xl shadow-xl">
                🎉
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.35em] text-violet-500 dark:text-violet-300">{t("levelUp")}</p>
              <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900 dark:text-white">{t("level")} {result.newLevel}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {t("fromLevelToLevel", { from: result.previousLevel, to: result.newLevel })}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTrophy && result.trophyReason && (
          <TrophyModal
            reason={result.trophyReason}
            streakCount={result.currentStreak}
            onClose={() => setShowTrophy(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
