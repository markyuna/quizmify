import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { RotateCcw, Swords } from "lucide-react";

import ChallengeFriendButton from "@/components/challenge/ChallengeFriendButton";
import AccuracyCard from "@/components/statistics/AccuracyCard";
import QuestionsList from "@/components/statistics/QuestionsList";
import ResultsCard from "@/components/statistics/ResultsCard";
import TimeTakenCard from "@/components/statistics/TimeTakenCard";
import { buttonVariants } from "@/components/ui/button";
import { getChallengeIdOfGame } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { buildQuizReplayHref } from "@/lib/quizReplay";
import { isChallengeableTopic } from "@/lib/share";
import { cn } from "@/lib/utils";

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

  if (!session?.user?.id) {
    redirect("/");
  }

  const { gameId } = await params;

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

  const timeEnded = game.timeEnded;
  const [challengeId, tChallenge] = await Promise.all([
    getChallengeIdOfGame(game.id),
    getTranslations("Challenge"),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50 py-6 sm:px-4 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950 md:px-6 md:py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-600 dark:text-cyan-300">
            {t("quizStatistics")}
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
            {game.topic}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 md:text-base">
            {t("fullBreakdown")}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {challengeId ? (
              <Link href={`/challenge/${challengeId}`} className={buttonVariants({ size: "lg" })}>
                <Swords className="mr-2 h-4 w-4" aria-hidden="true" />
                {tChallenge("seeWhoWon")}
              </Link>
            ) : (
              totalQuestions > 0 &&
              isChallengeableTopic(game.topic) && (
                <ChallengeFriendButton
                  gameId={game.id}
                  topic={game.topic}
                  correct={correctAnswers}
                  total={totalQuestions}
                  className="h-12"
                />
              )
            )}
            <Link
              href={buildQuizReplayHref(game, totalQuestions)}
              className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {t("playAgain")}
            </Link>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <TimeTakenCard
              timeStarted={game.timeStarted}
              timeEnded={timeEnded}
            />
          </div>

          <div className="md:col-span-3">
            <AccuracyCard accuracy={accuracy} />
          </div>

          <div className="md:col-span-5">
            <ResultsCard accuracy={accuracy} />
          </div>
        </section>

        <section className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-5 dark:border-white/10 sm:px-6 md:px-8 md:py-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t("questionReview")}
            </h2>

            <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-slate-200">
              {t("finalScore")}
              <span className="ml-2 font-bold text-slate-900 dark:text-white">
                {correctAnswers} / {totalQuestions}
              </span>
            </div>
          </div>

          <QuestionsList questions={questions} />
        </section>
      </div>
    </div>
  );
}