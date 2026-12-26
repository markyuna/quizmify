import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import DailyGame from "@/components/games/DailyGame";
import GamePageSections from "@/components/games/GamePageSections";
import WordOfDayGuide from "@/components/games/WordOfDayGuide";
import { GAME_PAGES_CONTENT } from "@/content/gamePages";
import { getRequestLocale } from "@/i18n/get-locale";
import { isGameKey } from "@/lib/games/catalog";
import { gamePageMetadata } from "@/lib/games/gamePageMetadata";
import { GAME_PAGES } from "@/lib/games/gamePages";

/** One of the three daily games, playable without an account. */
export async function generateMetadata({ params }: PageProps<"/games/[game]">): Promise<Metadata> {
  const { game } = await params;
  if (!isGameKey(game)) {
    const t = await getTranslations("NotFound");
    return { title: t("title") };
  }
  return gamePageMetadata(game);
}

export default async function DailyGamePage({ params }: PageProps<"/games/[game]">) {
  const { game } = await params;
  if (!isGameKey(game)) notFound();

  const [tMeta, locale] = await Promise.all([getTranslations("PageMeta"), getRequestLocale()]);

  return (
    <div className="mx-auto w-full max-w-5xl py-4 sm:py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-balance text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {tMeta(`${GAME_PAGES[game].meta}.title`)}
        </h1>
        <p className="mb-6 mt-2 text-pretty leading-7 text-slate-700 dark:text-slate-200">
          {GAME_PAGES_CONTENT[locale][game].intro}
        </p>

        {game === "word-of-day" && <WordOfDayGuide />}

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
          <DailyGame gameKey={game} />
        </div>
      </div>

      <GamePageSections gameKey={game} />
    </div>
  );
}
