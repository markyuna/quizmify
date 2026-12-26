"use client";

import * as React from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { useToast } from "./ui/use-toast";
import LoadingQuestions from "./LoadingQuestions";
import CrucigramaHeader from "./games/CrucigramaHeader";
import CrucigramaExampleTopics from "./games/CrucigramaExampleTopics";
import { DifficultyPicker, GAME_START_CARD, GameStartShell, NeuronGameCta, TopicInput } from "./games/GameStart";
import { useGameAccess } from "@/hooks/useGameAccess";
import { CRUCIGRAMA_COST_PER_GAME } from "@/lib/neurons/costs";
import { CRUCIGRAMA_DIFFICULTIES, type CrucigramaDifficulty } from "@/lib/crucigrama";

export default function CrucigramaCreation() {
  const t = useTranslations("CrucigramaPage");
  const tStart = useTranslations("GameStart");
  const router = useRouter();
  const { toast } = useToast();

  const access = useGameAccess("/api/crucigrama/eligibility", CRUCIGRAMA_COST_PER_GAME);
  const [topic, setTopic] = React.useState("");
  const [difficulty, setDifficulty] = React.useState<CrucigramaDifficulty>("easy");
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
    if (showLoader || !topic.trim() || access.loading || access.missing > 0) return;

    setShowLoader(true);
    try {
      const res = await axios.post<{ gameId: string }>("/api/crucigrama", { topic, difficulty });
      setFinished(true);
      navTimeout.current = setTimeout(() => router.push(`/crucigrama/${res.data.gameId}`), 700);
    } catch (err) {
      setShowLoader(false);
      const code = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : null;
      toast({
        title: t("errorTitle"),
        description:
          code === "INSUFFICIENT_NEURONS"
            ? t("errorInsufficient")
            : code === "CRUCIGRAMA_GENERATION_FAILED"
              ? t("errorGeneration")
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
        <CrucigramaHeader />

        <div className={`${GAME_START_CARD} space-y-4`}>
          <div>
            <TopicInput
              id="crucigrama-topic"
              label={tStart("topicLabel")}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t("topicPlaceholder")}
              maxLength={200}
            />
            <CrucigramaExampleTopics onSelect={setTopic} />
          </div>

          <DifficultyPicker
            label={t("difficultyLabel")}
            options={CRUCIGRAMA_DIFFICULTIES}
            value={difficulty}
            onChange={setDifficulty}
            getLabel={(level) => t(`difficulty.${level}`)}
            hint={t(`wordCount.${difficulty}`)}
          />
        </div>

        <NeuronGameCta access={access} label={t("generateCta")} type="submit" disabled={!topic.trim()} />
      </form>
    </GameStartShell>
  );
}
