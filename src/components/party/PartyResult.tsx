"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BarChart3, CloudOff, Flame, Loader2, RotateCcw, Trophy, type LucideIcon } from "lucide-react";

import type { Game } from "@/generated/prisma/client";
import CountUp from "@/components/CountUp";
import IconActionLink from "@/components/IconActionLink";
import type { PartyQuestion } from "@/components/party/PartyGame";
import QuizCelebrations from "@/components/results/QuizCelebrations";
import QuizRewards, { type QuizSubmitResult } from "@/components/results/QuizRewards";
import ResultActions from "@/components/results/ResultActions";
import ScoreSummary from "@/components/results/ScoreSummary";
import QuestionsList from "@/components/statistics/QuestionsList";
import { Button } from "@/components/ui/button";
import { getPartyTotals, type PartyAnswer } from "@/lib/partyMode";
import { buildQuizReplayHref } from "@/lib/quizReplay";

type PartyResultProps = {
  game: Game;
  /** In the order they were played. */
  questions: PartyQuestion[];
  answers: PartyAnswer[];
  seconds: number;
  /** null until the server has saved the game. */
  result: QuizSubmitResult | null;
  saveFailed: boolean;
  onRetrySave: () => void;
  challengeId: string | null;
  relatedTopics?: React.ReactNode;
};

export default function PartyResult({
  game,
  questions,
  answers,
  seconds,
  result,
  saveFailed,
  onRetrySave,
  challengeId,
  relatedTopics,
}: PartyResultProps) {
  const t = useTranslations("PartyMode");
  const tQuiz = useTranslations("MCQ");
  const totals = getPartyTotals(answers);
  const total = questions.length;
  const correct = result?.correctAnswers ?? totals.correct;
  const score = result?.score ?? Math.round((correct / total) * 100);
  const answersById = new Map(answers.map((answer) => [answer.questionId, answer]));

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {result && <QuizCelebrations result={result} />}

      <div className="animate-result-in">
        <ScoreSummary
          eyebrow={t("name")}
          topic={game.topic}
          score={score}
          correct={correct}
          total={total}
          seconds={seconds}
        >
          <dl className="mb-3 grid grid-cols-2 gap-2">
            <Figure Icon={Trophy} iconClassName="text-amber-500" label={t("pointsLabel")} value={totals.score} />
            <Figure Icon={Flame} iconClassName="text-orange-500" label={t("bestStreakLabel")} value={totals.bestStreak} />
          </dl>

          {result ? (
            <ResultActions
              gameId={game.id}
              topic={game.topic}
              challengeId={challengeId}
              score={score}
              correct={correct}
              total={total}
              replayHref={buildQuizReplayHref(game, total, { partyMode: true })}
              canPracticeMistakes={correct < total}
              currentStreak={result.currentStreak}
              extra={
                <IconActionLink
                  href={`/statistics/${game.id}`}
                  label={tQuiz("statistics")}
                  icon={<BarChart3 className="h-5 w-5" />}
                />
              }
            />
          ) : saveFailed ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100"
            >
              <p className="flex items-start gap-2 font-bold">
                <CloudOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {t("saveFailedTitle")}
              </p>
              <p className="mt-1">{t("saveFailedText")}</p>
              <Button onClick={onRetrySave} className="mt-3 w-full bg-none bg-violet-600 sm:w-auto">
                <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                {t("retry")}
              </Button>
            </div>
          ) : (
            // As tall as the actions that take its place on a phone.
            <p
              role="status"
              className="flex min-h-40 items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 sm:min-h-28"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              {tQuiz("saving")}
            </p>
          )}
        </ScoreSummary>
      </div>

      {result && <QuizRewards result={result} />}

      <section className="min-w-0 overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/80 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none">
        <QuestionsList
          questions={questions.map((question) => {
            const answer = answersById.get(question.id);
            return { ...question, userAnswer: answer?.selectedAnswer ?? null, isCorrect: answer?.isCorrect ?? null };
          })}
        />
      </section>

      {relatedTopics}
    </div>
  );
}

function Figure({
  Icon,
  iconClassName,
  label,
  value,
}: {
  Icon: LucideIcon;
  iconClassName: string;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl bg-slate-100 px-3 py-2.5 dark:bg-white/5">
      <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <Icon className={`h-3.5 w-3.5 shrink-0 ${iconClassName}`} aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
        <CountUp value={value} />
      </dd>
    </div>
  );
}
