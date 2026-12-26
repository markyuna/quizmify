"use client";

import * as React from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "./ui/use-toast";
import LoadingQuestions from "./LoadingQuestions";
import PuzzleDuJourUnlockModal from "./PuzzleDuJourUnlockModal";
import {
  DifficultyPicker,
  GAME_START_CARD,
  GamePlayButton,
  GameStartCta,
  GameStartShell,
  NeuronIcon,
  TopicInput,
} from "./games/GameStart";
import PuzzleDuJourHeader from "./games/PuzzleDuJourHeader";
import PopularThemesCarousel from "./games/PopularThemesCarousel";
import type { PuzzleDuJourDifficulty } from "@/lib/puzzleDuJour";
import { NEURON_UNLOCK_COSTS } from "@/lib/neurons/costs";
import { resolvePuzzleDuJourAccess } from "@/lib/neurons/access";

const DIFFICULTIES: PuzzleDuJourDifficulty[] = ["easy", "medium", "hard"];

type TopicSuggestion = { topic: string; topicNormalized: string };

type EligibilityResponse = {
  isPro: boolean;
  remainingToday: number;
  neuronsBalance: number;
  hasAvailableTicket: boolean;
};

export default function PuzzleDuJourCreation() {
  const t = useTranslations("PuzzleDuJour");
  const tStart = useTranslations("GameStart");
  const router = useRouter();
  const { toast } = useToast();

  const [eligibility, setEligibility] = React.useState<EligibilityResponse | null>(null);
  const [checking, setChecking] = React.useState(true);
  const [showUnlockModal, setShowUnlockModal] = React.useState(false);
  const [topic, setTopic] = React.useState("");
  const [difficulty, setDifficulty] = React.useState<PuzzleDuJourDifficulty>("easy");
  const [suggestedThemes, setSuggestedThemes] = React.useState<string[]>([]);
  const [loadingThemes, setLoadingThemes] = React.useState(false);
  const [showLoader, setShowLoader] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const navigationTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
    };
  }, []);

  // A ref (not a per-effect closure var) because this same fetch is reused
  // on demand from the unlock modal's onUnlocked, not just on mount.
  const mountedRef = React.useRef(true);
  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchEligibility = React.useCallback(async () => {
    try {
      const res = await axios.get<EligibilityResponse>("/api/puzzle-du-jour/eligibility");
      if (mountedRef.current) setEligibility(res.data);
    } catch {
      // Access stays unknown: the screen falls back to its locked state.
    } finally {
      if (mountedRef.current) setChecking(false);
    }
  }, []);

  React.useEffect(() => {
    fetchEligibility();
  }, [fetchEligibility]);

  React.useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setLoadingThemes(true);
    axios
      .get<{ suggestions: TopicSuggestion[] }>("/api/puzzle-du-jour/suggestions", {
        signal: controller.signal,
        timeout: 8000,
      })
      .then((res) => {
        if (!cancelled) setSuggestedThemes(res.data.suggestions.map((s) => s.topic));
      })
      .catch((error) => {
        if (cancelled || axios.isCancel(error)) return;
        // Secondary feature -- fall back to an empty list, which the
        // carousel renders as nothing (same as a legitimately empty
        // result). Logged, never surfaced to the user.
        console.error("Failed to load Puzzle du Jour topic suggestions:", error);
        setSuggestedThemes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingThemes(false);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const accessState = resolvePuzzleDuJourAccess({
    isPro: eligibility?.isPro ?? false,
    hasAvailableTicket: eligibility?.hasAvailableTicket ?? false,
    neuronsBalance: eligibility?.neuronsBalance ?? 0,
  });
  const isPro = accessState.kind === "pro";
  // Locked = the form (topic/suggestions/difficulty) stays disabled --
  // true unless Pro or already holding a ticket, matching the 2 states
  // that behave exactly like a normal, unrestricted creation.
  const locked = !checking && accessState.kind !== "pro" && accessState.kind !== "ticket_available";
  const atLimit = isPro && eligibility?.remainingToday === 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (checking) return;
    if (accessState.kind === "can_purchase") {
      setShowUnlockModal(true);
      return;
    }
    if (locked) return; // insufficient_balance -- button is disabled, nothing to do
    if (atLimit || showLoader || !topic.trim()) return;

    setShowLoader(true);
    try {
      const res = await axios.post<{ gameId: string }>("/api/puzzle-du-jour", { topic, difficulty });
      setFinished(true);
      navigationTimeoutRef.current = setTimeout(() => {
        router.push(`/puzzle-du-jour/${res.data.gameId}`);
      }, 800);
    } catch (err) {
      setShowLoader(false);
      const code = axios.isAxiosError(err) ? (err.response?.data as { error?: string } | undefined)?.error : null;
      toast({
        title: t("errorTitle"),
        description:
          code === "PUZZLE_DU_JOUR_TOPIC_BLOCKED"
            ? t("errorTopicBlocked")
            : code === "PUZZLE_DU_JOUR_DAILY_LIMIT_REACHED"
              ? t("errorDailyLimit")
              : t("errorGeneric"),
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
        <PuzzleDuJourHeader />

        <div className={cn(GAME_START_CARD, "space-y-4", locked && "opacity-70")}>
          <div>
            <TopicInput
              id="puzzle-topic"
              label={tStart("topicLabel")}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={locked}
              placeholder={t("topicPlaceholder")}
              maxLength={200}
            />

            {/* Nudges picks toward already-cached topics (see the
                topicNormalized+language cache lookup in POST /api/puzzle-du-jour)
                -- clicking only fills the input, it never submits on its own.
                The carousel renders nothing on its own when there are <2 themes
                and we're not loading; the wrapper mirrors that so no vertical
                gap is reserved for an absent section. */}
            {(loadingThemes || suggestedThemes.length >= 2) && (
              <div className="mt-3">
                <PopularThemesCarousel
                  themes={suggestedThemes}
                  isLoading={loadingThemes}
                  onThemeSelect={(theme) => setTopic(theme)}
                  currentTheme={topic}
                  disabled={locked}
                />
              </div>
            )}
          </div>

          <DifficultyPicker
            label={t("difficultyLabel")}
            options={DIFFICULTIES}
            value={difficulty}
            onChange={setDifficulty}
            getLabel={(level) => t(`difficulty.${level}`)}
            disabled={locked}
          />
        </div>

        <GameStartCta
          loading={checking}
          missing={accessState.kind === "insufficient_balance" ? accessState.missing : 0}
        >
          <GamePlayButton type="submit" disabled={atLimit || (!locked && !topic.trim())}>
            {accessState.kind === "can_purchase" ? (
              <>
                <NeuronIcon />
                {t("unlockForCost", { cost: NEURON_UNLOCK_COSTS.puzzleDuJour })}
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t("generateCta")}
              </>
            )}
          </GamePlayButton>
          {isPro && eligibility?.remainingToday != null && (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              {t("remainingToday", { count: eligibility.remainingToday })}
            </p>
          )}
          {accessState.kind === "ticket_available" && (
            <p className="text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              {t("ticketAvailableBadge")}
            </p>
          )}
          {accessState.kind === "can_purchase" && (
            <p className="flex items-center justify-center gap-1.5 text-center text-sm text-slate-500 dark:text-slate-400">
              <NeuronIcon size={16} />
              {tStart("balance", { balance: eligibility?.neuronsBalance ?? 0 })}
            </p>
          )}
        </GameStartCta>
      </form>

      <PuzzleDuJourUnlockModal
        open={showUnlockModal}
        onOpenChange={setShowUnlockModal}
        neuronsBalance={eligibility?.neuronsBalance ?? 0}
        onUnlocked={fetchEligibility}
      />
    </GameStartShell>
  );
}
