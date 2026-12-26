import { getTranslations } from "next-intl/server";
import { Gamepad2, HelpCircle, ListOrdered } from "lucide-react";

import GameTiles from "@/components/games/GameTiles";
import SectionHeading from "@/components/home/SectionHeading";
import { GAME_PAGES_CONTENT } from "@/content/gamePages";
import { getRequestLocale } from "@/i18n/get-locale";
import { ALL_GAMES } from "@/lib/games/allGames";
import type { GamePageKey } from "@/lib/games/gamePages";

/** What every public game page has below the game: how to play, questions, other games. */
export default async function GamePageSections({ gameKey }: { gameKey: GamePageKey }) {
  const [t, locale] = await Promise.all([getTranslations("GamePage"), getRequestLocale()]);
  const { steps, faq } = GAME_PAGES_CONTENT[locale][gameKey];

  return (
    <div className="mt-10 space-y-10">
      {steps.length > 0 && (
        <section aria-labelledby="how-to-play">
          <SectionHeading id="how-to-play" icon={ListOrdered} title={t("howToPlay")} />
          <ol className="grid gap-3 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step}
                className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-6 text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              >
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-200"
                >
                  {index + 1}
                </span>
                <span className="min-w-0">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="faq">
        <SectionHeading id="faq" icon={HelpCircle} title={t("faq")} />
        <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-white px-4 shadow-sm dark:divide-white/10 dark:border-white/10 dark:bg-white/5 sm:px-5">
          {faq.map(({ q, a }) => (
            <div key={q} className="py-4">
              <h3 className="font-bold leading-6 text-slate-900 dark:text-white">{q}</h3>
              <p className="mt-1 max-w-prose text-pretty text-sm leading-6 text-slate-700 dark:text-slate-200">{a}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="more-games">
        <SectionHeading id="more-games" icon={Gamepad2} title={t("moreGames")} />
        <GameTiles games={ALL_GAMES.filter((game) => game.key !== gameKey)} />
      </section>
    </div>
  );
}
