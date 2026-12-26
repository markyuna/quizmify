"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BarChart3, HelpCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { DifficultyPicker, GAME_START_CARD, GameStartShell, NeuronGameCta } from "@/components/games/GameStart";
import MorpionHeader from "@/components/games/MorpionHeader";
import MorpionHowToPlayModal from "@/components/games/MorpionHowToPlayModal";
import MorpionStatsModal from "@/components/games/MorpionStatsModal";
import { useGameAccess, type GameEligibility } from "@/hooks/useGameAccess";
import { MORPION_COST_PER_GAME } from "@/lib/neurons/costs";

const DIFFICULTIES = ["easy", "medium", "hard"] as const;
type Difficulty = (typeof DIFFICULTIES)[number];
const isDifficulty = (v: string): v is Difficulty => (DIFFICULTIES as readonly string[]).includes(v);

type Eligibility = GameEligibility & {
  /** Level recommended from the player's last games. */
  difficulty: string;
  recentWinRatio: number;
};

const SECONDARY_ACTION = "h-auto min-h-11 whitespace-normal rounded-2xl px-3 py-2 text-center leading-4";

export default function MorpionCreation() {
  const router = useRouter();
  const t = useTranslations("MorpionPage");
  const tStart = useTranslations("GameStart");
  const { toast } = useToast();

  const access = useGameAccess<Eligibility>("/api/morpion/eligibility", MORPION_COST_PER_GAME);
  const { eligibility } = access;

  // The recommended level is preselected until the player picks one.
  const [choice, setChoice] = useState<Difficulty | null>(null);
  const recommended = eligibility && isDifficulty(eligibility.difficulty) ? eligibility.difficulty : "medium";
  const difficulty = choice ?? recommended;

  const [creating, setCreating] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);

  const handleCreateGame = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/morpion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty }),
      });

      if (res.status === 402) {
        toast({
          title: tStart("insufficientTitle"),
          description: tStart("insufficientBody", { cost: access.cost }),
          variant: "destructive",
        });
        setCreating(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to create game");

      const data = (await res.json()) as { gameId: string };
      // Stays busy until the board has replaced this screen.
      router.push(`/morpion/${data.gameId}`);
    } catch (error) {
      console.error("Error creating game:", error);
      toast({ title: tStart("errorTitle"), description: t("error"), variant: "destructive" });
      setCreating(false);
    }
  };

  return (
    <GameStartShell>
      <MorpionHeader />

      <div className={GAME_START_CARD}>
        <DifficultyPicker
          label={t("difficultyLabel")}
          options={DIFFICULTIES}
          value={difficulty}
          onChange={setChoice}
          getLabel={(level) => t(`difficulty.${level}`)}
          hint={
            eligibility ? `${t("winRate")} · ${Math.round(eligibility.recentWinRatio * 100)} %` : undefined
          }
          disabled={creating}
        />
      </div>

      <NeuronGameCta
        access={access}
        label={t("playButton")}
        busy={creating}
        busyLabel={t("creating")}
        onClick={handleCreateGame}
      />

      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={() => setShowHowTo(true)} className={SECONDARY_ACTION}>
          <HelpCircle className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("howToPlayButton")}
        </Button>
        <Button type="button" variant="outline" onClick={() => setShowStats(true)} className={SECONDARY_ACTION}>
          <BarChart3 className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("statsButton")}
        </Button>
      </div>

      <MorpionStatsModal open={showStats} onOpenChange={setShowStats} />
      <MorpionHowToPlayModal
        open={showHowTo}
        onOpenChange={setShowHowTo}
        cost={access.cost}
        isPro={eligibility?.isPro ?? false}
      />
    </GameStartShell>
  );
}
