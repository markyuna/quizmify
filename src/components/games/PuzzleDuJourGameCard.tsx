"use client";

import * as React from "react";
import axios from "axios";
import Link from "@/components/LocaleLink";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { AllGamesEntry } from "@/lib/games/allGames";
import { resolvePuzzleDuJourAccess } from "@/lib/neurons/access";
import PuzzleDuJourUnlockModal from "@/components/PuzzleDuJourUnlockModal";
import {
  GRID_CARD_CLASS,
  GRID_CARD_HOVER_CLASS,
  GameCardBadge,
  GameCardGridBody,
  GameCardTileBody,
  NeuronCostBadge,
  TILE_CARD_CLASS,
} from "./GameCard";

/**
 * The client island for Puzzle du Jour's card -- the one game whose
 * card needs an interactive access flow (unlock modal) rather than a plain
 * link. Used by the three grid surfaces (GamesSidebarSection, CategorySidebar,
 * GameCarousel) in place of <GameCard variant="grid"> for this entry. The
 * header nav keeps a plain <GameCard>: it never had the unlock flow.
 *
 * Initial state comes from the server-resolved `initialIsPro` where the
 * caller has it; the rest (ticket, balance) is fetched on mount and
 * re-fetched after a successful unlock.
 */

type Eligibility = { isPro: boolean; hasAvailableTicket: boolean; neuronsBalance: number };

type PuzzleDuJourGameCardProps = {
  game: AllGamesEntry;
  initialIsPro?: boolean;
  /** "tile" is the homepage's larger card. */
  variant?: "grid" | "tile";
};

export default function PuzzleDuJourGameCard({
  game,
  initialIsPro = false,
  variant = "grid",
}: PuzzleDuJourGameCardProps) {
  const t = useTranslations();
  const tPuzzle = useTranslations("PuzzleDuJour");

  const [eligibility, setEligibility] = React.useState<Eligibility>({
    isPro: initialIsPro,
    hasAvailableTicket: false,
    neuronsBalance: 0,
  });
  const [showUnlockModal, setShowUnlockModal] = React.useState(false);

  const refetch = React.useCallback(
    () =>
      axios
        .get<Eligibility>("/api/puzzle-du-jour/eligibility")
        .then((res) => setEligibility(res.data))
        .catch(() => {}),
    []
  );

  React.useEffect(() => {
    refetch();
  }, [refetch]);

  const access = resolvePuzzleDuJourAccess(eligibility);
  const title = t(`${game.i18nNamespace}.${game.i18nKey}`);

  let badge: React.ReactNode = null;
  if (access.kind === "ticket_available") {
    badge = (
      <GameCardBadge variant={variant} tone="pro">
        {tPuzzle("ticketAvailableBadge")}
      </GameCardBadge>
    );
  } else if (access.kind === "can_purchase") {
    badge = (
      <NeuronCostBadge variant={variant}>
        {tPuzzle("unlockForCost", { cost: game.neuronCost ?? 0 })}
      </NeuronCostBadge>
    );
  } else if (access.kind === "insufficient_balance") {
    badge = (
      <NeuronCostBadge variant={variant}>
        {t("MorpionPage.costPerGame", { cost: game.neuronCost ?? 0 })}
      </NeuronCostBadge>
    );
  }

  const body =
    variant === "tile" ? (
      <GameCardTileBody game={game} title={title} badge={badge} />
    ) : (
      <GameCardGridBody game={game} title={title} badge={badge} />
    );
  const cardClass = variant === "tile" ? TILE_CARD_CLASS : cn(GRID_CARD_CLASS, GRID_CARD_HOVER_CLASS);

  if (access.kind === "can_purchase") {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowUnlockModal(true)}
          className={cn(cardClass, "w-full")}
        >
          {body}
        </button>
        <PuzzleDuJourUnlockModal
          open={showUnlockModal}
          onOpenChange={setShowUnlockModal}
          neuronsBalance={eligibility.neuronsBalance}
          onUnlocked={refetch}
        />
      </>
    );
  }

  if (access.kind === "insufficient_balance") {
    // Link through to the creation screen, which shows the earn/buy CTA
    // (InsufficientNeuronsCta) -- same landing as akinator/morpion.
    return (
      <Link href={game.href} className={cardClass}>
        {body}
      </Link>
    );
  }

  // "pro" or "ticket_available" -- a plain link into the game.
  return (
    <Link href={game.href} className={cardClass}>
      {body}
    </Link>
  );
}
