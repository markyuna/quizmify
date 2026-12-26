import Image from "next/image";
import Link from "@/components/LocaleLink";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { AllGamesEntry } from "@/lib/games/allGames";

/**
 * Presentational, dual-use card for one ALL_GAMES entry. Deliberately has
 * no "use client" directive and no data fetching: it renders fine inside a
 * Server Component (the /categories sidebar, the homepage carousel) and,
 * when imported by a Client Component (the per-category sidebar, the nav),
 * gets bundled client-side and reads i18n from NextIntlClientProvider.
 *
 * Access gating (unlock modals, guest/login states) is NOT here -- Puzzle
 * du Jour's is a client island (PuzzleDuJourGameCard, which reuses the
 * exported grid-card pieces below); everything else is handled by the
 * destination route.
 */

const NEURON_ICON_SRC = "/icono-neurona/neurona-hex-48.png";

export const GRID_CARD_CLASS =
  "card-lift group relative flex h-full flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-white/10 dark:bg-white/5";
export const GRID_CARD_HOVER_CLASS =
  "hover:border-violet-300 hover:bg-violet-50 dark:hover:border-violet-500/30 dark:hover:bg-violet-500/10";

/** Homepage tile: full-width square art, then a centred title and badge row. */
export const TILE_CARD_CLASS =
  "card-lift sheen group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white/80 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5";

export type GameCardVariant = "grid" | "tile" | "list" | "dropdown";

type GameCardProps = {
  game: AllGamesEntry;
  isPro: boolean;
  variant: GameCardVariant;
  /** Only honoured by the "grid" variant, and only if the entry has one. */
  withDescription?: boolean;
  /** e.g. closing the mobile nav sheet on navigation. */
  onNavigate?: () => void;
  className?: string;
};

export function GameImage({
  game,
  className,
  sizes = "56px",
}: {
  game: AllGamesEntry;
  className: string;
  sizes?: string;
}) {
  return (
    <div className={cn("relative shrink-0 overflow-hidden rounded-lg", className)}>
      {game.image ? (
        <Image
          src={game.image}
          alt=""
          fill
          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-110"
          sizes={sizes}
        />
      ) : game.icon ? (
        <div className="flex h-full w-full items-center justify-center text-violet-600 dark:text-violet-400">
          <game.icon className="h-5 w-5" />
        </div>
      ) : null}
    </div>
  );
}

/** Absolute top-right pill for the grid variant; inline pill otherwise. */
export function GameCardBadge({
  variant,
  tone,
  children,
}: {
  variant: GameCardVariant;
  tone: "pro" | "neuron" | "free";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        variant === "grid" && "absolute -top-1.5 -right-1.5",
        "flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold",
        variant === "tile" && "max-w-full text-[10px] leading-3",
        tone === "pro" && "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
        tone === "neuron" && "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300",
        tone === "free" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      )}
    >
      {children}
    </span>
  );
}

/**
 * Neuron-cost pill: the shared "{cost} per game" / "unlock for {cost}" badge
 * used by Morpion and Akinator (through DefaultBadge below) and by Puzzle du
 * Jour (through PuzzleDuJourGameCard). Always prefixes the Neuron icon so the
 * three games render identically -- this is the single definition, don't
 * inline a bare <GameCardBadge tone="neuron"> for a cost anywhere else.
 */
export function NeuronCostBadge({
  variant,
  children,
}: {
  variant: GameCardVariant;
  children: ReactNode;
}) {
  return (
    <GameCardBadge variant={variant} tone="neuron">
      <Image src={NEURON_ICON_SRC} alt="" width={12} height={12} />
      {children}
    </GameCardBadge>
  );
}

/** Image + title (+ optional description) -- the inner body of a grid card. */
export function GameCardGridBody({
  game,
  title,
  description,
  badge,
}: {
  game: AllGamesEntry;
  title: string;
  description?: string | null;
  badge?: ReactNode;
}) {
  return (
    <>
      {badge}
      <GameImage game={game} className="h-14 w-14" />
      <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{title}</span>
      {description && (
        <span className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">{description}</span>
      )}
    </>
  );
}

/** Inner body of a homepage tile. The badge row keeps its height when empty,
    so titles line up across a row whatever each game's badge is. */
export function GameCardTileBody({
  game,
  title,
  badge,
}: {
  game: AllGamesEntry;
  title: string;
  badge?: ReactNode;
}) {
  return (
    <>
      <GameImage
        game={game}
        className="aspect-square w-full rounded-none"
        sizes="(min-width: 1024px) 150px, (min-width: 768px) 25vw, 35vw"
      />
      <span className="flex w-full flex-1 flex-col items-center gap-1.5 px-1.5 py-2">
        <span className="flex min-h-8 max-w-full items-center">
          <span className="line-clamp-2 text-xs font-semibold leading-4 text-slate-900 dark:text-white">{title}</span>
        </span>
        <span className="mt-auto flex min-h-4 max-w-full items-center justify-center">{badge}</span>
      </span>
    </>
  );
}

function DefaultBadge({
  game,
  isPro,
  variant,
}: {
  game: AllGamesEntry;
  isPro: boolean;
  variant: GameCardVariant;
}) {
  const t = useTranslations();

  if (variant === "tile" && game.kind === "guest") {
    return (
      <GameCardBadge variant={variant} tone="free">
        {t("GuestGames.freeBadge")}
      </GameCardBadge>
    );
  }

  if (isPro) return null;

  if (game.showProBadge) {
    return (
      <GameCardBadge variant={variant} tone="pro">
        {t("Navbar.proBadge")}
      </GameCardBadge>
    );
  }

  if (game.neuronCost != null) {
    // Morpion, Akinator and (in the nav) Puzzle du Jour. The grid surfaces
    // route Puzzle du Jour through PuzzleDuJourGameCard, which renders
    // NeuronCostBadge directly. "{cost} par partie" phrasing is shared via
    // MorpionPage.costPerGame.
    return (
      <NeuronCostBadge variant={variant}>
        {t("MorpionPage.costPerGame", { cost: game.neuronCost })}
      </NeuronCostBadge>
    );
  }

  return null;
}

export default function GameCard({
  game,
  isPro,
  variant,
  withDescription,
  onNavigate,
  className,
}: GameCardProps) {
  const t = useTranslations();
  const title = t(`${game.i18nNamespace}.${game.i18nKey}`);
  const description =
    withDescription && game.descriptionKey
      ? t(`${game.i18nNamespace}.${game.descriptionKey}`)
      : null;

  const badge = <DefaultBadge game={game} isPro={isPro} variant={variant} />;

  // The nav dropdown owns its own <DropdownMenuItem>/<Link> wrapper, so this
  // variant is just the row's inner content.
  if (variant === "dropdown") {
    return (
      <span className="flex w-full items-center justify-between gap-2">
        <span>{title}</span>
        {badge}
      </span>
    );
  }

  if (variant === "list") {
    return (
      <Link
        href={game.href}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10",
          className
        )}
      >
        <GameImage game={game} className="h-6 w-6" />
        <span className="flex-1 truncate">{title}</span>
        {badge}
      </Link>
    );
  }

  if (variant === "tile") {
    return (
      <Link href={game.href} onClick={onNavigate} className={cn(TILE_CARD_CLASS, className)}>
        <GameCardTileBody game={game} title={title} badge={badge} />
      </Link>
    );
  }

  return (
    <Link
      href={game.href}
      onClick={onNavigate}
      className={cn(GRID_CARD_CLASS, GRID_CARD_HOVER_CLASS, className)}
    >
      <GameCardGridBody game={game} title={title} description={description} badge={badge} />
    </Link>
  );
}
