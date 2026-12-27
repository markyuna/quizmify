"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Lock, Zap } from "lucide-react";

import TrialOfferButton from "@/components/TrialOfferButton";
import type { TrophyReason } from "@/app/api/quiz/submit/route";
import { FREE_TRIAL_DAYS } from "@/lib/premium";
import { getLevelProgress } from "@/lib/xp";

/** What /api/quiz/submit answers. */
export type QuizSubmitResult = {
  success: boolean;
  attemptId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  earnedXp: number;
  speedBonusXp: number;
  newXp: number;
  previousLevel: number;
  newLevel: number;
  didLevelUp: boolean;
  hitFreeLimit: boolean;
  trialAvailable: boolean;
  paywallMessage: { key: string; values: Record<string, string | number> } | null;
  currentStreak: number;
  trophyReason: TrophyReason;
  curatedPracticeOnly: boolean;
  neuronsProgress: { neuronsEarned: number; correctTowardNext: number; neededForNext: number } | null;
};

/** What a finished quiz brought: XP and level, or the free limit, and Neurons. */
export default function QuizRewards({ result }: { result: QuizSubmitResult }) {
  const t = useTranslations("MCQ");
  const tTrial = useTranslations("Trial");
  const tRoot = useTranslations();
  const levelProgress = getLevelProgress(result.newXp);

  return (
    <>
      {result.hitFreeLimit && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 p-px shadow-2xl shadow-violet-500/20"
        >
          <div className="rounded-[1.7rem] bg-slate-900 p-5 dark:bg-slate-950">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 shadow-lg">
                <Lock className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-violet-300">{t("freeLimitReached")}</p>
                <p className="mt-1 text-lg font-black text-white">{t("reachedLevel2")}</p>
                <p className="mt-1 text-sm text-white/60">
                  {result.paywallMessage ? tRoot(result.paywallMessage.key, result.paywallMessage.values) : t("upgradePrompt")}
                </p>
              </div>
            </div>

            {result.trialAvailable ? (
              <>
                <TrialOfferButton
                  days={FREE_TRIAL_DAYS}
                  className="mt-4 h-12 w-full rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-500 text-sm font-bold text-white hover:opacity-90"
                />
                <Link
                  href="/upgrade"
                  className="mt-2 block text-center text-xs font-medium text-white/50 hover:text-white/80"
                >
                  {tTrial("orUpgrade")}
                </Link>
              </>
            ) : (
              <Link
                href="/upgrade"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-500 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity"
              >
                <Zap className="h-4 w-4" />
                {t("upgradeToPro")}
              </Link>
            )}
          </div>
        </motion.div>
      )}

      {!result.hitFreeLimit && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[1.75rem] border border-violet-200/60 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/8 to-cyan-500/10 p-4 backdrop-blur-xl sm:p-5 dark:border-violet-500/20 dark:from-violet-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              {/* 0 when a retry finds the quiz already saved: nothing new to announce. */}
              {result.earnedXp > 0 && (
                <>
                  <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">{t("xpEarned")}</p>
                  <p className="mt-1 text-3xl font-black text-slate-900 dark:text-white">+{result.earnedXp} XP</p>
                </>
              )}
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {t("level")} {result.newLevel} · {t("xpTotal", { xp: result.newXp })}
              </p>
              {result.speedBonusXp > 0 && (
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
                  <Zap className="h-3.5 w-3.5" />+{result.speedBonusXp} XP {t("speedBonus")}
                </p>
              )}
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{levelProgress.xpIntoCurrentLevel}/{levelProgress.xpPerLevel} XP</span>
                  <span>{Math.round(levelProgress.progressPercent)}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/40 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${levelProgress.progressPercent}%` }}
                    transition={{ duration: 0.9, delay: 0.4, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500"
                  />
                </div>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl bg-white/60 px-4 py-3 text-center shadow-sm dark:bg-white/10">
              <p className="text-xs text-slate-400">{t("level")}</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white">{result.newLevel}</p>
            </div>
          </div>
        </motion.div>
      )}

      {result.neuronsProgress && result.correctAnswers > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[1.75rem] border border-violet-200/60 bg-white/80 p-4 text-center text-sm font-semibold text-violet-700 backdrop-blur-xl dark:border-violet-500/20 dark:bg-white/5 dark:text-violet-300"
        >
          {result.neuronsProgress.neuronsEarned > 0
            ? t("neuronsBatchEarned", {
                neuronsEarned: result.neuronsProgress.neuronsEarned,
                correctTowardNext: result.neuronsProgress.correctTowardNext,
              })
            : t("neuronsBatchProgress", {
                correctAnswers: result.correctAnswers,
                correctTowardNext: result.neuronsProgress.correctTowardNext,
              })}
        </motion.div>
      )}
    </>
  );
}
