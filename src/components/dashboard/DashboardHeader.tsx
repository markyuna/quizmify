import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Crown, Flame } from "lucide-react";

import Avatar3D from "@/components/avatar/Avatar3D";
import CountUp from "@/components/CountUp";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import NeuronsInfoTooltip from "@/components/dashboard/NeuronsInfoTooltip";
import type { AvatarSkin } from "@/lib/avatarSkins";
import { cn } from "@/lib/utils";

type DashboardHeaderProps = {
  /** Null when the account has no name fit to greet with. */
  firstName: string | null;
  isPro: boolean;
  skin: AvatarSkin | null;
  xp: number;
  level: number;
  levelProgress: { xpToNextLevel: number; progressPercent: number };
  /** On the free plan's last level: there is no next one to count down to. */
  atFreeCap: boolean;
  streak: number;
  /** Null for free users, who have none. */
  streakProtections: number | null;
  neurons: number;
  neuronsProgress: { correctTowardNext: number; neededForNext: number };
};

const TILE = "min-w-0 rounded-2xl border border-slate-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5";

/** Who you are and how far you've got, in one card. */
export default async function DashboardHeader({
  firstName,
  isPro,
  skin,
  xp,
  level,
  levelProgress,
  atFreeCap,
  streak,
  streakProtections,
  neurons,
  neuronsProgress,
}: DashboardHeaderProps) {
  const t = await getTranslations("Dashboard");
  const percent = Math.round(levelProgress.progressPercent);

  const streakNote =
    streakProtections !== null
      ? t("protectionsRemaining", { count: streakProtections })
      : streak > 0
        ? t("streakKeep")
        : t("streakStart");

  return (
    <header
      className={cn(
        "relative isolate grid gap-3 overflow-hidden p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-6",
        DASHBOARD_CARD
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-violet-500/15 via-transparent to-cyan-500/15"
        aria-hidden="true"
      />

      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <Avatar3D level={level} size={64} className="rounded-full" skin={skin} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h1 className="min-w-0 text-xl font-black leading-tight tracking-tight text-slate-900 [overflow-wrap:anywhere] dark:text-white sm:text-2xl">
              {firstName ? t("greeting", { name: firstName }) : t("greetingNoName")}
            </h1>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold",
                isPro
                  ? "border-amber-300/60 bg-amber-400/15 text-amber-700 dark:border-amber-400/30 dark:text-amber-300"
                  : "border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              )}
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              {isPro ? t("proStatus") : t("freeStatus")}
            </span>
          </div>

          <p className="mt-1.5 flex items-baseline justify-between gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <span>
              {t("level")} {level}
            </span>
            <span className="tabular-nums text-violet-700 dark:text-violet-300">
              <CountUp value={xp} /> {t("xp")}
            </span>
          </p>
          <div
            role="progressbar"
            aria-label={t("levelProgress")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
          >
            <div
              className="animate-bar-grow h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1 text-xs leading-4 text-slate-600 dark:text-slate-300">
            {atFreeCap
              ? t("atLevel2")
              : t("xpToNextLevel", { toGo: levelProgress.xpToNextLevel, nextLevel: level + 1 })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className={TILE}>
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Flame
              className={cn("h-4 w-4 shrink-0", streak > 0 ? "text-amber-500" : "text-slate-400")}
              aria-hidden="true"
            />
            {t("streak")}
          </p>
          <p className="mt-0.5 text-lg font-black leading-6 text-slate-900 dark:text-white">
            {t("streakDays", { count: streak })}
          </p>
          <p className="mt-1 text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">{streakNote}</p>
        </div>

        {/* The link covers the tile; the info button sits above it. */}
        <div className={cn("card-lift relative", TILE)}>
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Link href="/history?tab=neurons" className="after:absolute after:inset-0 after:rounded-2xl">
              {t("neurons")}
            </Link>
            <span className="relative z-10 inline-flex">
              <NeuronsInfoTooltip isPro={isPro} />
            </span>
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-lg font-black leading-6 tabular-nums text-slate-900 dark:text-white">
            <Image src="/icono-neurona/neurona-hex-48.png" alt="" width={20} height={20} />
            <CountUp value={neurons} />
          </p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10" aria-hidden="true">
            <div
              className="animate-bar-grow h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
              style={{ width: `${(neuronsProgress.correctTowardNext / neuronsProgress.neededForNext) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">
            {t("neuronsProgress", {
              correct: neuronsProgress.correctTowardNext,
              needed: neuronsProgress.neededForNext,
            })}
          </p>
        </div>
      </div>
    </header>
  );
}
