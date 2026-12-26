import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, CalendarCheck, Gamepad2, Zap } from "lucide-react";

import GameTiles from "@/components/games/GameTiles";
import QuizTopicSearch from "@/components/games/QuizTopicSearch";
import SectionHeading from "@/components/home/SectionHeading";
import Link from "@/components/LocaleLink";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";
import { localizePath } from "@/i18n/localized-paths";
import { prisma } from "@/lib/db";
import { ALL_GAMES } from "@/lib/games/allGames";
import { isGameKey } from "@/lib/games/catalog";
import { GAME_PAGES } from "@/lib/games/gamePages";
import { getAuthSession } from "@/lib/nextauth";
import { isEffectivelyPro } from "@/lib/paywall";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("games.title"),
    description: t("games.description"),
    alternates: await localizedAlternates("/games"),
  };
}

export default async function GamesPage({ searchParams }: PageProps<"/games">) {
  // The daily games used to be played at /games?game=<key>: links already
  // shared keep working, with their campaign tag.
  const { game, ...otherParams } = await searchParams;
  if (isGameKey(game)) {
    const query = new URLSearchParams(
      Object.entries(otherParams).filter((entry): entry is [string, string] => typeof entry[1] === "string")
    ).toString();
    const path = localizePath(GAME_PAGES[game].path, await getRequestLocale());
    permanentRedirect(query ? `${path}?${query}` : path);
  }

  const [t, tMeta, session] = await Promise.all([
    getTranslations("GamePage"),
    getTranslations("PageMeta"),
    getAuthSession(),
  ]);
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscriptionStatus: true, premiumUntil: true },
      })
    : null;
  const isPro = user ? isEffectivelyPro(user) : false;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-10 py-4 sm:py-8">
      <header>
        <h1 className="text-balance text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {tMeta("games.title")}
        </h1>
        <p className="mt-2 max-w-prose text-pretty leading-7 text-slate-700 dark:text-slate-200">
          {tMeta("games.description")}
        </p>
      </header>

      <section aria-labelledby="free-games">
        <SectionHeading
          id="free-games"
          icon={Zap}
          title={t(session?.user ? "freeTitleSignedIn" : "freeTitle")}
          subtitle={t("freeSubtitle")}
        />
        <GameTiles games={ALL_GAMES.filter((entry) => entry.kind === "guest")} isPro={isPro} />
      </section>

      <section aria-labelledby="account-games">
        <SectionHeading
          id="account-games"
          icon={Gamepad2}
          title={t(session?.user ? "accountTitleSignedIn" : "accountTitle")}
          subtitle={t("accountSubtitle")}
        />
        <GameTiles games={ALL_GAMES.filter((entry) => entry.kind !== "guest")} isPro={isPro} />
        <Link
          href={GAME_PAGES["daily-challenge"].path}
          className="card-lift group mt-3 flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-rose-500 text-white">
            <CalendarCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-slate-900 dark:text-white">{t("dailyTitle")}</span>
            <span className="block text-sm leading-5 text-slate-600 dark:text-slate-300">{t("dailyBody")}</span>
          </span>
          <ArrowRight
            className="h-5 w-5 shrink-0 text-violet-700 transition-transform motion-safe:group-hover:translate-x-1 dark:text-violet-300"
            aria-hidden="true"
          />
        </Link>
      </section>

      <QuizTopicSearch />
    </div>
  );
}
