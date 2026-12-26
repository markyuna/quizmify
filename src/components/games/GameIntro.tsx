import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CalendarCheck } from "lucide-react";

import GamePageSections from "@/components/games/GamePageSections";
import { Button } from "@/components/ui/button";
import { GAME_PAGES_CONTENT } from "@/content/gamePages";
import { getRequestLocale } from "@/i18n/get-locale";
import { authPath } from "@/lib/callbackUrl";
import { getGameByKey } from "@/lib/games/allGames";
import { GAME_PAGES, type IntroGameKey } from "@/lib/games/gamePages";

/**
 * What signed-out visitors and search engines get at the address of a game
 * that needs an account: a presentation instead of a redirect to /login.
 */
export default async function GameIntro({ gameKey }: { gameKey: IntroGameKey }) {
  const { path, meta } = GAME_PAGES[gameKey];
  const [t, tMeta, locale] = await Promise.all([
    getTranslations("GamePage"),
    getTranslations("PageMeta"),
    getRequestLocale(),
  ]);
  const image = getGameByKey(gameKey)?.image;

  return (
    <div className="mx-auto w-full max-w-5xl py-4 sm:py-8">
      <div className="flex flex-col items-center gap-6 rounded-3xl border border-slate-200/80 bg-white/80 p-6 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:flex-row sm:gap-8 sm:p-8 sm:text-left">
        {image ? (
          <Image
            src={image}
            alt=""
            width={208}
            height={208}
            priority
            className="h-36 w-36 shrink-0 rounded-3xl object-cover sm:h-52 sm:w-52"
          />
        ) : (
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500 to-rose-500 text-white sm:h-52 sm:w-52">
            <CalendarCheck className="h-14 w-14 sm:h-24 sm:w-24" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-balance text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tMeta(`${meta}.title`)}
          </h1>
          <p className="mt-3 max-w-prose text-pretty leading-7 text-slate-700 dark:text-slate-200">
            {GAME_PAGES_CONTENT[locale][gameKey].intro}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-auto min-h-11 whitespace-normal py-2.5">
              <Link href={authPath("/register", path)}>{t("createAccount")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-auto min-h-11 whitespace-normal py-2.5">
              <Link href={authPath("/login", path)}>{t("haveAccount")}</Link>
            </Button>
          </div>
        </div>
      </div>

      <GamePageSections gameKey={gameKey} />
    </div>
  );
}
