"use client";

import * as React from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "./ui/use-toast";
import LoadingQuestions from "./LoadingQuestions";
import PeintreHeader from "./games/PeintreHeader";
import { GAME_START_CARD, GameStartShell, NeuronGameCta, OptionLabel } from "./games/GameStart";
import { useGameAccess } from "@/hooks/useGameAccess";
import { PEINTRE_COST_PER_GAME } from "@/lib/neurons/costs";
import { PEINTRE_DECKS, peintreImageUrl } from "@/lib/peintre/decks";

export default function PeintreCreation() {
  const t = useTranslations("Peintre");
  const router = useRouter();
  const { toast } = useToast();

  const access = useGameAccess("/api/peintre/eligibility", PEINTRE_COST_PER_GAME);
  const [deckKey, setDeckKey] = React.useState<string>(PEINTRE_DECKS[0]?.deckKey ?? "");
  const [showLoader, setShowLoader] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const navTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (navTimeout.current) clearTimeout(navTimeout.current);
    },
    []
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (showLoader || !deckKey || access.loading || access.missing > 0) return;

    setShowLoader(true);
    try {
      const res = await axios.post<{ gameId: string }>("/api/peintre", { deckKey });
      setFinished(true);
      navTimeout.current = setTimeout(() => router.push(`/peintre/${res.data.gameId}`), 700);
    } catch (err) {
      setShowLoader(false);
      const code = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : null;
      toast({
        title: t("errorTitle"),
        description: code === "INSUFFICIENT_NEURONS" ? t("errorInsufficient") : t("errorGeneric"),
        variant: "destructive",
      });
    }
  }

  if (showLoader) {
    return (
      <LoadingQuestions
        finished={finished}
        loadingTexts={t.raw("loadingTexts") as string[]}
        secondaryLine={t("loadingSecondaryLine")}
      />
    );
  }
  return (
    <GameStartShell>
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        <PeintreHeader />

        <div className={GAME_START_CARD}>
          <OptionLabel>{t("deckLabel")}</OptionLabel>
          {/* A sideways shelf on phones, so the play button stays on the first screen; a grid from sm. */}
          <div
            role="group"
            aria-label={t("deckLabel")}
            className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 pt-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:p-0"
          >
            {PEINTRE_DECKS.map((deck) => {
              const selected = deckKey === deck.deckKey;
              return (
                <button
                  key={deck.deckKey}
                  type="button"
                  onClick={() => setDeckKey(deck.deckKey)}
                  aria-pressed={selected}
                  className={cn(
                    "group relative w-36 shrink-0 snap-start overflow-hidden rounded-2xl border text-left transition active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 sm:w-auto",
                    selected
                      ? "border-violet-500 ring-2 ring-violet-500/40 dark:border-violet-400"
                      : "border-slate-200 hover:border-violet-300 dark:border-white/10 dark:hover:border-violet-500/40"
                  )}
                >
                  <span className="relative block aspect-[4/3] w-full bg-slate-100 dark:bg-white/10">
                    <Image
                      src={peintreImageUrl(deck, deck.coverSlug)}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 144px, 160px"
                      className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                    />
                    {selected && (
                      <span className="animate-answer-pop absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-white shadow">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="block p-2.5">
                    <span className="block text-sm font-bold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-slate-100">
                      {t(`decks.${deck.deckKey}.title`)}
                    </span>
                    <span className="block text-xs leading-4 text-slate-500 dark:text-slate-400">
                      {t("deckQuestionCount", { count: deck.questions.length })}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <NeuronGameCta access={access} label={t("generateCta")} type="submit" disabled={!deckKey} />
      </form>
    </GameStartShell>
  );
}
