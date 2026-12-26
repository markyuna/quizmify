"use client";

import * as React from "react";
import { AnimatePresence } from "framer-motion";
import { Trophy as TrophyIcon, Medal, Star, Crown } from "lucide-react";
import { useTranslations } from "next-intl";

import ExpandableList from "@/components/dashboard/ExpandableList";
import TrophyModal from "@/components/trophy/TrophyModal";
import { getTrophyShape, type TrophyShape } from "@/lib/trophyTiers";
import { cn } from "@/lib/utils";
import type { TrophyReason } from "@/app/api/quiz/submit/route";

export type TrophyItem = {
  id: string;
  kind: Exclude<TrophyReason, null>;
  streakCount: number | null;
  topic: string | null;
};

const VISIBLE_COUNT = 4;

const STYLES: Record<TrophyShape, { icon: typeof TrophyIcon; classes: string }> = {
  cup: {
    icon: TrophyIcon,
    classes: "border-amber-300/50 bg-amber-50/70 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
  },
  medal: {
    icon: Medal,
    classes: "border-orange-300/50 bg-orange-50/70 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300",
  },
  star: {
    icon: Star,
    classes: "border-violet-300/50 bg-violet-50/70 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300",
  },
  crown: {
    icon: Crown,
    classes: "border-yellow-300/50 bg-yellow-50/70 text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-300",
  },
};

export default function TrophyGrid({ trophies }: { trophies: TrophyItem[] }) {
  const t = useTranslations("TrophyCabinet");
  const [selected, setSelected] = React.useState<TrophyItem | null>(null);

  return (
    <>
      <ExpandableList
        limit={VISIBLE_COUNT}
        className="grid gap-2 @sm:grid-cols-2"
        items={trophies.map((trophy) => {
          const { icon: Icon, classes } = STYLES[getTrophyShape(trophy.kind, trophy.streakCount)];
          return {
            id: trophy.id,
            node: (
              <button
                type="button"
                onClick={() => setSelected(trophy)}
                className={cn("card-lift flex h-full w-full items-center gap-2.5 rounded-2xl border p-2 text-left", classes)}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/70 shadow-sm dark:bg-white/10">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-5">
                    {trophy.kind === "perfect" ? t("perfectLabel") : t("streakLabel", { count: trophy.streakCount ?? 0 })}
                  </span>
                  <span className="block text-xs leading-4 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                    {trophy.topic || t("unknownTopic")}
                  </span>
                </span>
              </button>
            ),
          };
        })}
      />

      <AnimatePresence>
        {selected && (
          <TrophyModal
            reason={selected.kind}
            streakCount={selected.streakCount ?? 0}
            autoDismissMs={0}
            trophySize={140}
            compact
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
