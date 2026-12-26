"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertCircle, LayoutDashboard, Plus, RotateCcw, Swords } from "lucide-react";

import ChallengeFriendButton from "@/components/challenge/ChallengeFriendButton";
import ExportPdfButton from "@/components/ExportPdfButton";
import IconActionLink from "@/components/IconActionLink";
import ShareResultButton from "@/components/ShareResultButton";
import { buttonVariants } from "@/components/ui/button";
import { isChallengeableTopic } from "@/lib/share";
import { cn } from "@/lib/utils";

type ResultActionsProps = {
  gameId: string;
  topic: string;
  /** The challenge this game was played for. */
  challengeId: string | null;
  /** The challenge the player already made from this game. */
  ownChallengeId?: string | null;
  score: number;
  correct: number;
  total: number;
  /** See buildQuizReplayHref. */
  replayHref: string;
  /** Whether /quiz/mistakes has something to serve. */
  canPracticeMistakes: boolean;
  currentStreak?: number;
  puzzleImageUrl?: string | null;
  /** More icon buttons, first in the secondary row. */
  extra?: React.ReactNode;
};

// Labels wrap instead of overflowing: two of these share a 320px-wide phone.
const ACTION_CLASS = "h-auto min-h-12 whitespace-normal px-3 py-2 text-center leading-tight";

/**
 * What to do after a quiz: three labelled actions, then the rest as icons.
 * Must sit inside a `@container` (see ScoreSummary) -- it's as wide as the
 * page on the result screen and a narrow column on /statistics.
 */
export default function ResultActions({
  gameId,
  topic,
  challengeId,
  ownChallengeId = null,
  score,
  correct,
  total,
  replayHref,
  canPracticeMistakes,
  currentStreak = 0,
  puzzleImageUrl = null,
  extra,
}: ResultActionsProps) {
  const t = useTranslations("MCQ");
  const tChallenge = useTranslations("Challenge");
  // A "practice your mistakes" game has no topic of its own to challenge a
  // friend on, nor to generate a new quiz about.
  const hasOwnTopic = isChallengeableTopic(topic);
  const challengeToOpen = challengeId ?? ownChallengeId;
  const hasChallenge = challengeToOpen !== null || (hasOwnTopic && total > 0);
  const primary = cn(ACTION_CLASS, "col-span-2 @lg:col-span-1");
  const secondary = cn(buttonVariants({ variant: "outline" }), ACTION_CLASS);

  return (
    <>
      <div className={cn("grid grid-cols-2 gap-2", hasChallenge && "@lg:grid-cols-3")}>
        {challengeToOpen ? (
          // prefetch={false}: opening their own challenge marks its results as seen.
          <Link href={`/challenge/${challengeToOpen}`} prefetch={false} className={cn(buttonVariants(), primary)}>
            <Swords className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
            {tChallenge(challengeId ? "seeWhoWon" : "seeYourChallenge")}
          </Link>
        ) : (
          hasChallenge && (
            <ChallengeFriendButton gameId={gameId} topic={topic} correct={correct} total={total} className={primary} />
          )
        )}

        {canPracticeMistakes ? (
          // prefetch={false}: opening that page creates the practice game.
          <Link href="/quiz/mistakes" prefetch={false} className={secondary}>
            <AlertCircle className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
            {t("practiceMistakes")}
          </Link>
        ) : (
          hasOwnTopic && (
            <Link href={replayHref} className={secondary}>
              <RotateCcw className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
              {t("playAgain")}
            </Link>
          )
        )}

        <Link href="/quiz" className={secondary}>
          <Plus className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("newQuiz")}
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {extra}
        {canPracticeMistakes && hasOwnTopic && (
          <IconActionLink href={replayHref} label={t("playAgain")} icon={<RotateCcw className="h-5 w-5" />} />
        )}
        <ExportPdfButton gameId={gameId} compact />
        <ShareResultButton
          compact
          topic={topic}
          linkPath={replayHref}
          score={score}
          correctAnswers={correct}
          totalQuestions={total}
          currentStreak={currentStreak}
          puzzleImageUrl={puzzleImageUrl}
        />
        <IconActionLink
          href="/dashboard"
          label={t("backToDashboard")}
          icon={<LayoutDashboard className="h-5 w-5" />}
        />
      </div>
    </>
  );
}
