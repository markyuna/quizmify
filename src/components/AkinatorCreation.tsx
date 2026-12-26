"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Brain, Crown, HelpCircle, type LucideIcon } from "lucide-react";

import { useToast } from "@/components/ui/use-toast";
import AkinatorHeader from "@/components/games/AkinatorHeader";
import { GAME_START_CARD, GameStartShell, NeuronGameCta, OptionLabel } from "@/components/games/GameStart";
import { useGameAccess } from "@/hooks/useGameAccess";
import { AKINATOR_COST_PER_GAME } from "@/lib/neurons/costs";
import { cn } from "@/lib/utils";

const STEPS: { key: "step1" | "step2" | "step3"; icon: LucideIcon; tone: string }[] = [
  { key: "step1", icon: HelpCircle, tone: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200" },
  { key: "step2", icon: Brain, tone: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-200" },
  { key: "step3", icon: Crown, tone: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200" },
];

export default function AkinatorCreation() {
  const t = useTranslations("AkinatorPage");
  const tStart = useTranslations("GameStart");
  const router = useRouter();
  const { toast } = useToast();
  const access = useGameAccess("/api/akinator/eligibility", AKINATOR_COST_PER_GAME);
  const [starting, setStarting] = useState(false);

  const handleStartGame = async () => {
    setStarting(true);
    try {
      const res = await fetch("/api/akinator", { method: "POST" });
      if (res.status === 402) {
        toast({
          title: tStart("insufficientTitle"),
          description: tStart("insufficientBody", { cost: access.cost }),
          variant: "destructive",
        });
        setStarting(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to start game");
      const data = (await res.json()) as { gameId: string };
      // Stays busy until the game has replaced this screen.
      router.push(`/akinator/${data.gameId}`);
    } catch (error) {
      console.error("Error starting game:", error);
      toast({ title: tStart("errorTitle"), description: t("failedToStart"), variant: "destructive" });
      setStarting(false);
    }
  };

  return (
    <GameStartShell>
      <AkinatorHeader />

      <div className={GAME_START_CARD}>
        <OptionLabel>{t("howItWorks")}</OptionLabel>
        <ol className="space-y-3 sm:grid sm:grid-cols-3 sm:gap-3 sm:space-y-0">
          {STEPS.map(({ key, icon: Icon, tone }) => (
            <li key={key} className="flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center">
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl", tone)}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-5 text-slate-900 dark:text-white">{t(key)}</span>
                <span className="block text-sm leading-5 text-slate-600 dark:text-slate-300">{t(`${key}desc`)}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <NeuronGameCta
        access={access}
        label={t("startGame")}
        busy={starting}
        busyLabel={t("starting")}
        onClick={handleStartGame}
      />
    </GameStartShell>
  );
}
