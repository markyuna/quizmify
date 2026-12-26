import { getTranslations } from "next-intl/server";
import { Trophy as TrophyIcon } from "lucide-react";

import DashboardCard from "@/components/dashboard/DashboardCard";
import { loadSection } from "@/components/dashboard/loadSection";
import TrophyGrid from "@/components/dashboard/TrophyGrid";
import { prisma } from "@/lib/db";

export default async function TrophyCabinetCard({ userId }: { userId: string }) {
  const t = await getTranslations("TrophyCabinet");
  const data = await loadSection("trophies", () =>
    Promise.all([
      prisma.trophy.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 12,
        select: { id: true, kind: true, streakCount: true, game: { select: { topic: true } } },
      }),
      prisma.trophy.count({ where: { userId } }),
    ])
  );
  if (!data) return null;
  const [trophies, trophyCount] = data;

  return (
    <DashboardCard
      icon={TrophyIcon}
      iconClassName="text-amber-500"
      title={t("title")}
      aside={trophyCount > 0 && <span className="font-bold tabular-nums">{trophyCount}</span>}
    >
      {trophies.length === 0 ? (
        <p className="text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{t("emptySubtitle")}</p>
      ) : (
        <TrophyGrid
          trophies={trophies.map(({ game, ...trophy }) => ({ ...trophy, topic: game?.topic ?? null }))}
        />
      )}
    </DashboardCard>
  );
}
