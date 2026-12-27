import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/nextauth";
import { trackFunnelEvent } from "@/lib/traffic/events";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { isEffectivelyPro } from "@/lib/paywall";
import { getTodayDateKey } from "@/lib/guestPlay";
import { computeDifficulty } from "@/lib/morpion/ai";
import { spendNeurons } from "@/lib/neurons";
import { MORPION_COST_PER_GAME } from "@/lib/neurons/costs";
import { createEmptyBoard } from "@/lib/morpion/logic";
import { morpionCreateSchema } from "@/schemas/form/morpion";
import { reportRouteError } from "@/lib/errors/report";
import { lockUser } from "@/lib/userLock";

const findOpenGame = (client: Prisma.TransactionClient, userId: string) =>
  client.morpionGame.findFirst({
    where: { userId, status: "in_progress" },
    orderBy: { createdAt: "desc" },
  });

export async function POST(request: Request) {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  // Optional { difficulty } from the /morpion selector; anything invalid or
  // absent falls through to the adaptive auto-computation.
  const parsedBody = morpionCreateSchema.safeParse(await request.json().catch(() => ({})));
  const selectedDifficulty = parsedBody.success ? parsedBody.data.difficulty : undefined;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionStatus: true,
        premiumUntil: true,
        neuronsBalance: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const isPro = isEffectivelyPro(user);

    // One in-progress game at a time, for every user (Pro or not). A second
    // POST while a game is still open just hands back that same game rather
    // than spawning a parallel one -- which, for Pro, would also let two
    // "first game of the day" both look free before either completes.
    const openGame = await findOpenGame(prisma, userId);
    if (openGame) {
      return NextResponse.json({
        gameId: openGame.id,
        board: JSON.parse(openGame.board),
        playerSymbol: openGame.playerSymbol,
        difficulty: openGame.difficulty,
      });
    }

    const recentGames = await prisma.morpionGame.findMany({
      where: {
        userId,
        status: { in: ["won", "lost", "draw"] },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { status: true },
    });

    const difficulty = computeDifficulty(recentGames, selectedDifficulty);

    // Pro's first *completed* game of the day is free. Until that row exists
    // (written on completion in [gameId]/move/route.ts), a Pro create pays
    // nothing; once it exists, Pro pays Neurons like a free user. FREE users
    // are never eligible -- they always pay.
    const freeQuotaUsed =
      isPro &&
      (await prisma.userDailyFreeGame.findUnique({
        where: {
          userId_gameKey_date: {
            userId,
            gameKey: "morpion",
            date: getTodayDateKey(),
          },
        },
        select: { id: true },
      })) !== null;
    const chargeNeurons = !isPro || freeQuotaUsed;

    const game = await prisma.$transaction(async (tx) => {
      // A simultaneous request may have opened a game since the check above:
      // hand that one back instead of charging twice.
      await lockUser(tx, userId);
      const justOpened = await findOpenGame(tx, userId);
      if (justOpened) return justOpened;

      if (chargeNeurons) {
        const paid = await spendNeurons(tx, {
          userId,
          type: "spend_morpion",
          cost: MORPION_COST_PER_GAME,
          gameKey: "morpion",
        });
        if (!paid) throw new Error("INSUFFICIENT_NEURONS");
      }

      // Crear partida
      return tx.morpionGame.create({
        data: {
          userId,
          board: JSON.stringify(createEmptyBoard()),
          difficulty,
          playerSymbol: "X",
          status: "in_progress",
        },
      });
    });

    await trackFunnelEvent("account_game", userId);

    return NextResponse.json({
      gameId: game.id,
      board: JSON.parse(game.board),
      playerSymbol: game.playerSymbol,
      difficulty: game.difficulty,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_NEURONS") {
      return NextResponse.json({ error: "Insufficient neurons" }, { status: 402 });
    }

    reportRouteError("POST /api/morpion", error);

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
