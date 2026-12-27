import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import FinishedQuizGuard from "@/components/FinishedQuizGuard";
import PartyGame from "@/components/party/PartyGame";
import RelatedTopics from "@/components/results/RelatedTopics";
import { authPath } from "@/lib/callbackUrl";
import { getChallengeIdOfGame } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";

type PartyPageProps = {
  params: Promise<{
    gameId: string;
  }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("party.title"),
  };
}

export default async function PartyPage({ params }: PartyPageProps) {
  const session = await getAuthSession();
  const { gameId } = await params;

  if (!session?.user?.id) {
    redirect(authPath("/login", `/play/party/${gameId}`));
  }

  if (!gameId) {
    redirect("/quiz");
  }

  const game = await prisma.game.findFirst({
    where: {
      id: gameId,
      userId: session.user.id,
      gameType: "mcq",
    },
    include: {
      questions: {
        select: {
          id: true,
          question: true,
          answer: true,
          options: true,
          explanation: true,
          imageUrl: true,
        },
        orderBy: {
          id: "asc",
        },
      },
    },
  });

  if (!game) {
    redirect("/quiz");
  }

  // Already submitted (back button, reload, old link): show the results
  // instead of restarting the game at question 1.
  if (game.timeEnded) {
    redirect(`/statistics/${game.id}`);
  }

  return (
    <FinishedQuizGuard gameId={game.id}>
      <PartyGame
        game={game}
        challengeId={await getChallengeIdOfGame(game.id)}
        relatedTopics={
          <Suspense fallback={null}>
            <RelatedTopics game={game} questionCount={game.questions.length} />
          </Suspense>
        }
      />
    </FinishedQuizGuard>
  );
}
