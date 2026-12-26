"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2, X, Plus, Minus, Divide } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGuestId, useGuestChallenge, useSubmitGuestAnswer } from "@/hooks/useGuestRound";
import { usePersonalityAnimalStatus } from "@/hooks/usePersonalityTest";
import ShareLinkButton from "@/components/ShareLinkButton";
import ConversionModal from "./ConversionModal";
import MascotDiscoveryNudge from "./MascotDiscoveryNudge";

type MathOp = "+" | "-" | "*" | "/";
type MathStep = { a: number; b: number; op: MathOp; result: number };
type Tile = { id: number; value: number };

// `symbol` is what the operation reads as, on screen and to screen readers.
const OPS: readonly {
  op: MathOp;
  symbol: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { op: "+", symbol: "+", icon: Plus },
  { op: "-", symbol: "−", icon: Minus },
  { op: "*", symbol: "×", icon: X },
  { op: "/", symbol: "÷", icon: Divide },
];

// Client-side mirror of applyMathOp in src/lib/games/mathTarget.ts -- kept
// separate rather than imported, since that module pulls in guestPlay.ts
// -> src/lib/db.ts (Prisma/pg), which must never end up in a client bundle.
// The server never trusts this copy either way; it revalidates every step
// itself in grade().
function applyMathOp(a: number, b: number, op: MathOp): number | null {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a > b ? a - b : null;
    case "*":
      return a * b;
    case "/":
      return b !== 0 && a % b === 0 ? a / b : null;
  }
}

type RevealedResult = {
  isCorrect: boolean;
  target: number;
  reachedValue: number | null;
  xpAwarded: number;
};

type MathTargetCardProps = {
  isAuthenticated: boolean;
};

export default function MathTargetCard({ isAuthenticated }: MathTargetCardProps) {
  const t = useTranslations("GuestGames.mathTarget");
  const tShare = useTranslations("ShareLink");
  const guestId = useGuestId();
  const { data: challengeData, isLoading: isChallengeLoading } = useGuestChallenge("math_target", guestId);

  const target = challengeData?.challenge.target as number | undefined;
  const operands = challengeData?.challenge.operands as number[] | undefined;

  const [tiles, setTiles] = React.useState<Tile[] | null>(null);
  const [steps, setSteps] = React.useState<MathStep[]>([]);
  const [armedId, setArmedId] = React.useState<number | null>(null);
  const [pendingOp, setPendingOp] = React.useState<MathOp | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [showModal, setShowModal] = React.useState(false);
  const [revealedResult, setRevealedResult] = React.useState<RevealedResult | null>(null);
  // Set when a submit comes back alreadyPlayedByUser -- this account
  // already completed today's round under a different guestId/session,
  // discovered only at submit time (challengeData.attempted was stale).
  // Forces the same already-played state challengeData.attempted drives.
  const [forcedAlreadyPlayed, setForcedAlreadyPlayed] = React.useState(false);
  const nextIdRef = React.useRef(0);

  const alreadyPlayed = (challengeData?.attempted ?? false) || forcedAlreadyPlayed;

  React.useEffect(() => {
    if (!operands || tiles !== null) return;
    nextIdRef.current = operands.length;
    setTiles(operands.map((value, id) => ({ id, value })));
  }, [operands, tiles]);

  const submitAnswer = useSubmitGuestAnswer();
  const animalStatus = usePersonalityAnimalStatus(isAuthenticated);

  function handleTileClick(tile: Tile) {
    setError(null);

    if (armedId === null) {
      setArmedId(tile.id);
      return;
    }
    if (armedId === tile.id) {
      setArmedId(null);
      setPendingOp(null);
      return;
    }
    if (pendingOp === null) {
      setArmedId(tile.id);
      return;
    }

    const armedTile = tiles?.find((t2) => t2.id === armedId);
    if (!armedTile) return;

    const result = applyMathOp(armedTile.value, tile.value, pendingOp);
    if (result === null) {
      setError(t("invalidOperation"));
      setArmedId(null);
      setPendingOp(null);
      return;
    }

    const newTile: Tile = { id: nextIdRef.current++, value: result };
    setTiles((prev) => (prev ?? []).filter((t2) => t2.id !== armedId && t2.id !== tile.id).concat(newTile));
    setSteps((prev) => [...prev, { a: armedTile.value, b: tile.value, op: pendingOp, result }]);
    setArmedId(null);
    setPendingOp(null);
  }

  async function handleSubmitTile(tile: Tile) {
    if (!guestId || !challengeData) return;

    const result = await submitAnswer.mutateAsync({
      gameKey: "math_target",
      guestId,
      challengeId: challengeData.challengeId,
      answer: { steps, finalValue: tile.value },
    });

    if (result.alreadyPlayedByUser) {
      setForcedAlreadyPlayed(true);
    } else if (result.claimed) {
      const payload = result.resultPayload as { target?: number; reachedValue?: number | null } | undefined;
      setRevealedResult({
        isCorrect: result.isCorrect ?? false,
        target: payload?.target ?? 0,
        reachedValue: payload?.reachedValue ?? null,
        xpAwarded: result.xpAwarded ?? 0,
      });
    } else {
      setShowModal(true);
    }
  }

  if (isChallengeLoading || !challengeData || !tiles) {
    return (
      <div className="flex h-32 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
      </div>
    );
  }

  if (alreadyPlayed && !revealedResult) {
    return (
      <div className="rounded-2xl bg-slate-100 px-3 py-4 text-center text-sm text-slate-500 dark:bg-white/10 dark:text-slate-400">
        {isAuthenticated ? t("comeBackTomorrow") : t("alreadyPlayedGuest")}
        {!isAuthenticated && (
          <Button className="mt-3 w-full" size="sm" onClick={() => setShowModal(true)}>
            {t("seeResultCta")}
          </Button>
        )}
        <ShareLinkButton
          path="/games/math-target"
          campaign="math-target"
          text={tShare("mathPlayed")}
          className="mt-3 w-full"
        />
        <ConversionModal open={showModal} onOpenChange={setShowModal} />
      </div>
    );
  }

  if (revealedResult) {
    return (
      <div className="rounded-2xl bg-slate-100 px-3 py-4 text-center dark:bg-white/10">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {revealedResult.isCorrect
            ? t("youWon", { target: revealedResult.target })
            : t("youLost", { target: revealedResult.target, reached: revealedResult.reachedValue ?? "?" })}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("xpAwarded", { xp: revealedResult.xpAwarded })}
        </p>
        <ShareLinkButton
          path="/games/math-target"
          campaign="math-target"
          text={revealedResult.isCorrect ? tShare("mathWon") : tShare("mathLost")}
          className="mt-3 w-full"
        />
        <MascotDiscoveryNudge
          isAuthenticated={isAuthenticated}
          hasMascot={!!animalStatus.data?.hasAnimal}
          lastDismissedAt={animalStatus.data?.lastMascotNudgeDismissedAt ?? null}
        />
      </div>
    );
  }

  const armedTile = armedId === null ? undefined : tiles.find((tile) => tile.id === armedId);
  const pendingSymbol = OPS.find(({ op }) => op === pendingOp)?.symbol;

  return (
    <div>
      <p className="text-center text-3xl font-black tabular-nums text-slate-900 dark:text-white">
        {target}
      </p>
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">{t("targetLabel")}</p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            aria-pressed={armedId === tile.id}
            onClick={() => handleTileClick(tile)}
            disabled={submitAnswer.isPending}
            className={cn(
              "animate-mark-in flex h-12 min-w-12 items-center justify-center rounded-xl border px-2 text-base font-bold tabular-nums transition duration-150 active:scale-95 motion-reduce:transition-none",
              armedId === tile.id
                ? "scale-105 border-violet-500 bg-violet-500 text-white shadow-md shadow-violet-500/30"
                : "border-slate-200 bg-white text-slate-900 hover:border-violet-300 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-violet-400/50"
            )}
          >
            {tile.value}
          </button>
        ))}
      </div>

      <div className="mt-3 flex justify-center gap-2">
        {OPS.map(({ op, symbol, icon: Icon }) => (
          <button
            key={op}
            type="button"
            aria-label={symbol}
            aria-pressed={pendingOp === op}
            onClick={() => setPendingOp(op)}
            disabled={armedId === null || submitAnswer.isPending}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-xl border transition duration-150 active:scale-95 disabled:opacity-40 motion-reduce:transition-none",
              pendingOp === op
                ? "border-fuchsia-500 bg-fuchsia-500 text-white shadow-md shadow-fuchsia-500/30"
                : "border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>

      {/* One line, always there, so the buttons below don't jump: the error, or the operation being built. */}
      <p
        aria-live="polite"
        className={cn(
          "mt-2 min-h-5 text-center text-sm font-semibold tabular-nums",
          error ? "text-xs text-red-500" : "text-slate-600 dark:text-slate-300"
        )}
      >
        {error ?? (armedTile && pendingSymbol ? `${armedTile.value} ${pendingSymbol} ?` : "")}
      </p>

      <Button
        type="button"
        className="mt-2 h-11 w-full transition active:scale-[0.98] motion-reduce:transition-none"
        disabled={!armedTile || submitAnswer.isPending}
        onClick={() => armedTile && handleSubmitTile(armedTile)}
      >
        {armedTile ? t("submitValue", { value: armedTile.value }) : t("useThis")}
      </Button>

      {submitAnswer.isPending && (
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Loader2 className="h-3 w-3 animate-spin" />
          {t("submitting")}
        </p>
      )}

      <ConversionModal open={showModal} onOpenChange={setShowModal} />
    </div>
  );
}
