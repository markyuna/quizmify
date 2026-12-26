"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Flag, Gamepad2, Handshake, RotateCcw, Sparkles, Trophy, type LucideIcon } from "lucide-react";

import CountUp from "@/components/CountUp";
import Link from "@/components/LocaleLink";
import { buttonVariants } from "@/components/ui/button";
import { getSuggestedGames } from "@/lib/games/allGames";
import { cn } from "@/lib/utils";

import { GameImage, TILE_CARD_CLASS } from "./GameCard";

export type GameResultTone = "win" | "draw" | "loss" | "neutral";

const TONES: Record<GameResultTone, { icon: LucideIcon; card: string; badge: string; title: string }> = {
  win: {
    icon: Trophy,
    card: "border-emerald-300/70 bg-emerald-50/80 dark:border-emerald-500/30 dark:bg-emerald-500/10",
    badge: "bg-emerald-500 text-white shadow-emerald-500/30",
    title: "text-emerald-700 dark:text-emerald-300",
  },
  draw: {
    icon: Handshake,
    card: "border-amber-300/70 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-500/10",
    badge: "bg-amber-500 text-white shadow-amber-500/30",
    title: "text-amber-700 dark:text-amber-300",
  },
  loss: {
    icon: Flag,
    card: "border-rose-300/70 bg-rose-50/80 dark:border-rose-500/30 dark:bg-rose-500/10",
    badge: "bg-rose-500 text-white shadow-rose-500/30",
    title: "text-rose-700 dark:text-rose-300",
  },
  neutral: {
    icon: Sparkles,
    card: "border-violet-300/70 bg-violet-50/80 dark:border-violet-500/30 dark:bg-violet-500/10",
    badge: "bg-violet-600 text-white shadow-violet-500/30",
    title: "text-slate-900 dark:text-white",
  },
};

type GameResultProps = {
  /** ALL_GAMES key of the game that just ended; it is left out of the suggestions. */
  gameKey: string;
  tone: GameResultTone;
  /** Small line above the title, e.g. "Result". */
  eyebrow?: string;
  title: string;
  detail?: React.ReactNode;
  /** XP won. The figure is hidden at 0. */
  xp?: number;
  /** Lines under the XP: a bonus, the free plan's XP limit... */
  notes?: React.ReactNode;
  playAgainHref: string;
  playAgainLabel: string;
  /** False for a game that was already over when the page loaded: no scrolling to the result then. */
  reveal?: boolean;
  /** Shown between the result and the other games, e.g. a review of the answers. */
  review?: React.ReactNode;
  /** More actions under "play again", e.g. challenging a friend. */
  children?: React.ReactNode;
  className?: string;
};

/**
 * How every game ends: what happened, the XP counting up, one button to play
 * again and three other games, so a finished game always leads somewhere.
 */
export default function GameResult({
  gameKey,
  tone,
  eyebrow,
  title,
  detail,
  xp = 0,
  notes,
  playAgainHref,
  playAgainLabel,
  reveal = true,
  review,
  children,
  className,
}: GameResultProps) {
  const t = useTranslations();
  const ref = React.useRef<HTMLElement>(null);
  const { icon: Icon, card, badge, title: titleClass } = TONES[tone];
  const suggestions = getSuggestedGames(gameKey);

  // The result often appears below a board the player was looking at.
  React.useEffect(() => {
    if (!reveal) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "nearest" });
    // Only when the result first shows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={cn(reveal && "animate-result-in", "space-y-5", className)}>
      {/* scroll-mt clears the fixed site header when the page scrolls up to the result. */}
      <section
        ref={ref}
        aria-live="polite"
        className={cn("scroll-mb-6 scroll-mt-24 rounded-3xl border p-5 text-center shadow-sm sm:p-6", card)}
      >
        <span
          className={cn(
            "animate-answer-pop mx-auto flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg",
            badge
          )}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        {eyebrow && (
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {eyebrow}
          </p>
        )}
        <h2 className={cn("text-balance text-2xl font-black leading-tight", eyebrow ? "mt-1" : "mt-3", titleClass)}>
          {title}
        </h2>
        {detail && (
          <div className="mx-auto mt-2 max-w-sm text-pretty text-sm leading-6 text-slate-700 dark:text-slate-200">
            {detail}
          </div>
        )}
        {xp > 0 && (
          <p className="mx-auto mt-4 inline-flex items-baseline gap-1.5 rounded-full bg-white px-4 py-1.5 text-xl font-black tabular-nums text-amber-600 shadow-sm dark:bg-white/10 dark:text-amber-300">
            <CountUp value={xp} prefix="+" duration={0.9} />
            <span className="text-sm font-bold">XP</span>
          </p>
        )}
        {notes && (
          <div className="mt-3 space-y-1 text-sm font-semibold leading-5 text-slate-600 dark:text-slate-300">
            {notes}
          </div>
        )}
        <div className="mt-5 flex flex-col items-stretch gap-2 sm:mx-auto sm:max-w-xs">
          <Link
            href={playAgainHref}
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-auto min-h-12 whitespace-normal rounded-2xl py-2.5 text-center text-base font-bold transition active:scale-[0.98] motion-reduce:active:scale-100"
            )}
          >
            <RotateCcw className="mr-2 h-5 w-5 shrink-0" aria-hidden="true" />
            {playAgainLabel}
          </Link>
          {children}
        </div>
      </section>

      {review}

      <section aria-labelledby="result-more-games">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2
            id="result-more-games"
            className="flex min-w-0 items-center gap-2 text-base font-bold leading-tight text-slate-900 dark:text-white"
          >
            <Gamepad2 className="h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            {t("GamePage.moreGames")}
          </h2>
          <Link
            href="/games"
            className="inline-flex min-h-9 shrink-0 items-center rounded-xl px-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 dark:text-violet-300 dark:hover:bg-violet-500/15"
          >
            {t("GamePage.allGames")}
          </Link>
        </div>
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {suggestions.map((game) => (
            <li key={game.key} className="min-w-0">
              <Link href={game.href} className={TILE_CARD_CLASS}>
                <GameImage
                  game={game}
                  className="aspect-square w-full rounded-none"
                  sizes="(min-width: 640px) 170px, 30vw"
                />
                <span className="flex flex-1 items-center justify-center px-1.5 py-2 text-xs font-semibold leading-4 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                  {t(`${game.i18nNamespace}.${game.i18nKey}`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
