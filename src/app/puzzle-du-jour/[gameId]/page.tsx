import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import PuzzleDuJourBoard from "@/components/PuzzleDuJourBoard";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("puzzleDuJour.title"),
  };
}

export default async function PuzzleDuJourGamePage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const [session, { gameId }] = await Promise.all([getAuthSession(), params]);
  if (!session?.user?.id) redirect(authPath("/login", `/puzzle-du-jour/${gameId}`));

  const game = await prisma.puzzleDuJourGame.findUnique({ where: { id: gameId } });

  if (!game || game.userId !== session.user.id) {
    redirect("/puzzle-du-jour");
  }

  return (
    <div className="mx-auto w-full max-w-2xl sm:py-4">
      <PuzzleDuJourBoard
        gameId={game.id}
        topic={game.topic}
        difficulty={game.difficulty}
        gridCols={game.gridCols}
        gridRows={game.gridRows}
        imageUrl={game.imageUrl}
        initialStatus={game.status}
        xpEarned={game.xpEarned}
      />
    </div>
  );
}
