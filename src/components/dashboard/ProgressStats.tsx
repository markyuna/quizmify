import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Brain, Clock3, Target, Trophy } from "lucide-react";

import CountUp from "@/components/CountUp";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { cn, formatTimeDelta } from "@/lib/utils";

type ProgressStatsProps = {
  attempts: number;
  gamesCreated: number;
  correct: number;
  answered: number;
  averageScore: number;
  bestScore: number;
  secondsPlayed: number;
};

export default async function ProgressStats({
  attempts,
  gamesCreated,
  correct,
  answered,
  averageScore,
  bestScore,
  secondsPlayed,
}: ProgressStatsProps) {
  const t = await getTranslations("Dashboard");
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const averageSeconds = attempts > 0 ? Math.round(secondsPlayed / attempts) : 0;

  const stats: { key: string; icon: typeof Brain; color: string; title: string; value: ReactNode; note: string }[] = [
    {
      key: "attempts",
      icon: Brain,
      color: "text-violet-600 dark:text-violet-300",
      title: t("statAttemptsTitle"),
      value: <CountUp value={attempts} />,
      note: t("statAttemptsSubtitle", { count: gamesCreated }),
    },
    {
      key: "accuracy",
      icon: Target,
      color: "text-cyan-600 dark:text-cyan-300",
      title: t("statAccuracyTitle"),
      value: (
        <>
          <CountUp value={accuracy} />%
        </>
      ),
      note: t("statAccuracySubtitle", { correct, total: answered }),
    },
    {
      key: "score",
      icon: Trophy,
      color: "text-amber-600 dark:text-amber-300",
      title: t("statScoreTitle"),
      value: (
        <>
          <CountUp value={averageScore} />%
        </>
      ),
      note: t("statScoreSubtitle", { best: `${bestScore}%` }),
    },
    {
      key: "time",
      icon: Clock3,
      color: "text-emerald-600 dark:text-emerald-300",
      title: t("statTimeTitle"),
      value: formatTimeDelta(averageSeconds) || "0s",
      note: t("statTimeSubtitle", { total: formatTimeDelta(secondsPlayed) || "0s" }),
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {stats.map(({ key, icon: Icon, color, title, value, note }) => (
        <div key={key} className={cn("min-w-0 p-3 sm:p-4", DASHBOARD_CARD)}>
          <dt className="flex items-center gap-1.5 text-xs font-medium leading-4 text-slate-600 dark:text-slate-300">
            <Icon className={cn("h-4 w-4 shrink-0", color)} aria-hidden="true" />
            {title}
          </dt>
          <dd>
            <span className="mt-1 block text-2xl font-black leading-8 tabular-nums text-slate-900 dark:text-white">
              {value}
            </span>
            <span className="block text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">{note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
