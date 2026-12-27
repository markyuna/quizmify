import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import FinishedQuizGuard from "@/components/FinishedQuizGuard";
import MCQ from "@/components/MCQ";
import RelatedTopics from "@/components/results/RelatedTopics";
import { authPath } from "@/lib/callbackUrl";
import { getChallengeIdOfGame } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { getGuestIdFromCookie } from "@/lib/guestQuiz";
import { getNeuronsProgress, isNeuronsEligibleDifficulty } from "@/lib/neurons";

type MCQPageProps = {
  params: Promise<{
    gameId: string;
  }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("mcq.title"),
  };
}

export default async function MCQPage({ params }: MCQPageProps) {
  const session = await getAuthSession();
  const userId = session?.user?.id ?? null;
  const guestId = userId ? null : await getGuestIdFromCookie();

  const { gameId } = await params;
  const signInPath = authPath("/login", `/play/mcq/${gameId}`);

  if (!userId && !guestId) {
    redirect(signInPath);
  }

  if (!gameId) {
    redirect("/quiz");
  }

  const game = await prisma.game.findFirst({
    where: {
      id: gameId,
      gameType: "mcq",
      // Owner-scoped either way: a real user's own games, or the specific
      // still-unclaimed guest game this browser's cookie created.
      ...(userId ? { userId } : { guestId, userId: null }),
    },
    include: {
      questions: {
        select: {
          id: true,
          question: true,
          answer: true,
          options: true,
          explanation: true,
          country: true,
          imageUrl: true,
        },
        orderBy: {
          id: "asc",
        },
      },
    },
  });

  if (!game) {
    // Signed out, it may well be their own game: a browser keeps the guest
    // cookie after signing up.
    redirect(userId ? "/quiz" : signInPath);
  }

  // Already submitted (back button, reload, old link): show the results
  // instead of restarting the quiz at question 1. Guests never get here --
  // their game's timeEnded is only set when /api/guest/claim-quiz moves it
  // onto a real account, and /statistics requires a session anyway.
  if (userId && game.timeEnded) {
    redirect(`/statistics/${game.id}`);
  }

  const challengeId = await getChallengeIdOfGame(game.id);

  // How far the user already was toward their next 50-Neuron batch *before*
  // this quiz -- the starting point for MCQ's live in-quiz Neurons badge.
  // Only meaningful for a signed-in user on a medium/hard game (easy games
  // earn no Neurons); null otherwise, and MCQ then hides the badge entirely.
  const initialNeuronsCorrectTowardNext =
    userId && isNeuronsEligibleDifficulty(game.difficulty)
      ? (await getNeuronsProgress(prisma, userId)).correctTowardNext
      : null;

  return (
    <FinishedQuizGuard gameId={game.id}>
      <MCQ
        game={game}
        isGuest={!userId}
        initialNeuronsCorrectTowardNext={initialNeuronsCorrectTowardNext}
        challengeId={challengeId}
        // Guests never see the result screen before signing up.
        relatedTopics={
          userId && (
            <Suspense fallback={null}>
              <RelatedTopics game={game} questionCount={game.questions.length} />
            </Suspense>
          )
        }
      />
    </FinishedQuizGuard>
  );
}