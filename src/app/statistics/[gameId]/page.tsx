import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import RelatedTopics from "@/components/results/RelatedTopics";
import ResultActions from "@/components/results/ResultActions";
import ScoreSummary from "@/components/results/ScoreSummary";
import QuestionsList from "@/components/statistics/QuestionsList";
import { authPath } from "@/lib/callbackUrl";
import { getChallengeIdMadeFrom, getChallengeIdOfGame } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { buildQuizReplayHref } from "@/lib/quizReplay";
import { isChallengeableTopic } from "@/lib/share";

type StatisticsPageProps = {
  params: Promise<{
    gameId: string;
  }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("statistics.title"),
  };
}

export default async function StatisticsPage({
  params,
}: StatisticsPageProps) {
  const session = await getAuthSession();
  const t = await getTranslations("Statistics");
  const { gameId } = await params;

  if (!session?.user?.id) {
    redirect(authPath("/login", `/statistics/${gameId}`));
  }

  if (!gameId) {
    redirect("/quiz");
  }

  const game = await prisma.game.findUnique({
    where: {
      id: gameId,
    },
    include: {
      questions: {
        orderBy: {
          id: "asc",
        },
      },
    },
  });

  if (!game || game.userId !== session.user.id) {
    redirect("/quiz");
  }

  if (!game.timeEnded) {
    redirect(`/play/mcq/${gameId}`);
  }

  const questions = game.questions ?? [];
  const totalQuestions = questions.length;

  const correctAnswers = questions.filter(
    (question) => question.isCorrect === true
  ).length;

  const accuracy =
    totalQuestions > 0
      ? Math.round((correctAnswers / totalQuestions) * 100)
      : 0;

  const [challengeId, ownChallengeId, pendingMistake, tMCQ] = await Promise.all([
    getChallengeIdOfGame(game.id),
    getChallengeIdMadeFrom(game.id),
    // An old quiz's mistakes may all have been practised since.
    correctAnswers < totalQuestions
      ? prisma.userQuestionProgress.findFirst({
          where: { userId: session.user.id, needsReview: true },
          select: { id: true },
        })
      : null,
    getTranslations("MCQ"),
  ]);

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4 lg:max-w-6xl lg:grid-cols-[24rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-6">
      <ScoreSummary
        eyebrow={t("quizStatistics")}
        topic={isChallengeableTopic(game.topic) ? game.topic : tMCQ("practiceMistakes")}
        score={accuracy}
        correct={correctAnswers}
        total={totalQuestions}
        seconds={(game.timeEnded.getTime() - game.timeStarted.getTime()) / 1000}
      >
        <ResultActions
          gameId={game.id}
          topic={game.topic}
          challengeId={challengeId}
          ownChallengeId={ownChallengeId}
          score={accuracy}
          correct={correctAnswers}
          total={totalQuestions}
          replayHref={buildQuizReplayHref(game, totalQuestions)}
          canPracticeMistakes={pendingMistake !== null}
        />
      </ScoreSummary>

      <section className="min-w-0 overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/80 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <QuestionsList questions={questions} />
      </section>

      <Suspense fallback={null}>
        <RelatedTopics game={game} questionCount={totalQuestions} />
      </Suspense>
    </div>
  );
}
