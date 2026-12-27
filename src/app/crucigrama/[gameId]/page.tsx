import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import CrucigramaBoard from "@/components/CrucigramaBoard";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { toClientCrossword, type CrosswordLayout } from "@/lib/crucigrama/grid";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return { title: t("crucigrama.title") };
}

export default async function CrucigramaGamePage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const [session, { gameId }] = await Promise.all([getAuthSession(), params]);
  if (!session?.user?.id) redirect(authPath("/login", `/crucigrama/${gameId}`));

  const game = await prisma.crucigramaGame.findUnique({ where: { id: gameId } });
  if (!game || game.userId !== session.user.id) redirect("/crucigrama");

  return (
    <div className="mx-auto w-full max-w-3xl sm:py-4">
      <CrucigramaBoard
        gameId={game.id}
        topic={game.topic}
        difficulty={game.difficulty}
        initialStatus={
          game.status === "completed" || game.status === "revealed"
            ? game.status
            : "in_progress"
        }
        xpEarned={game.xpEarned}
        puzzle={toClientCrossword(JSON.parse(game.layout) as CrosswordLayout)}
      />
    </div>
  );
}
