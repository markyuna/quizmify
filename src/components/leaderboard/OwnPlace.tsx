import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import type { LeaderboardPage } from "@/lib/leaderboard";
import { cn } from "@/lib/utils";
import { useEntryText } from "./LeaderboardList";

type OwnPlaceProps = {
  self: LeaderboardPage["self"];
  byTopic: boolean;
  /** Where the player's row is, when it's on another page. */
  listHref: string | null;
};

/** The player's place, above the list so it always shows, and what it takes to climb. */
export default function OwnPlace({ self, byTopic, listHref }: OwnPlaceProps) {
  const t = useTranslations("Leaderboard");
  const describe = useEntryText(byTopic);

  if (!self) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-violet-300/60 bg-violet-50 p-4 dark:border-violet-400/30 dark:bg-violet-500/10">
        <p className="min-w-0 flex-1 basis-48 text-pretty text-sm font-semibold leading-5 text-slate-900 dark:text-white">
          {byTopic ? t("notRankedTopic") : t("notRankedGlobal")}
        </p>
        <Link href="/quiz" className={cn(buttonVariants(), "sheen")}>
          <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("playCta")}
        </Link>
      </section>
    );
  }

  const { entry, gap } = self;
  const { value, detail } = describe(entry);
  return (
    <section
      aria-label={t("yourPlace")}
      className="flex items-center gap-3 rounded-3xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 text-white shadow-lg shadow-violet-500/20"
    >
      <p className="shrink-0 rounded-2xl bg-white/15 px-3 py-2 text-center ring-1 ring-white/20">
        <span className="block text-xs font-semibold leading-4">{t("yourPlace")}</span>
        <span className="block text-2xl font-black leading-7 tabular-nums">{entry.rank}</span>
      </p>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-5">
          {value} · {detail}
        </p>
        <p className="text-pretty text-sm leading-5">
          {gap === null ? t("atTop") : byTopic ? t("gapCorrect", { gap }) : t("gapXp", { gap })}
        </p>
        {listHref && (
          <Link
            href={listHref}
            className="-mb-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4"
          >
            {t("seeMyPlace")}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
