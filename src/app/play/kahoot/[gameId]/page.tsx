import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import FinishedQuizGuard from "@/components/FinishedQuizGuard";
import QuizGame from "@/components/quiz-game/QuizGame";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";

type KahootPageProps = {
  params: Promise<{
    gameId: string;
  }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("kahoot.title"),
  };
}

export default async function KahootPage({ params }: KahootPageProps) {
  const session = await getAuthSession();
  const { gameId } = await params;

  if (!session?.user?.id) {
    redirect(authPath("/login", `/play/kahoot/${gameId}`));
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
    redirect("/quiz");
  }

  // Already submitted (back button, reload, old link): show the results
  // instead of restarting the game at question 1.
  if (game.timeEnded) {
    redirect(`/statistics/${game.id}`);
  }

  return (
    <FinishedQuizGuard gameId={game.id}>
      <QuizGame game={game} />
    </FinishedQuizGuard>
  );
}
