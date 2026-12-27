import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/nextauth";
import { trackFunnelEvent } from "@/lib/traffic/events";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { isEffectivelyPro } from "@/lib/paywall";
import { getTodayDateKey } from "@/lib/guestPlay";
import { spendNeurons } from "@/lib/neurons";
import { AKINATOR_COST_PER_GAME } from "@/lib/neurons/costs";
import { getImageUrl, getRandomCharacterKey } from "@/lib/akinator/characters";
import { reportRouteError } from "@/lib/errors/report";
import { lockUser } from "@/lib/userLock";

const findOpenGame = (client: Prisma.TransactionClient, userId: string) =>
  client.akinatorGame.findFirst({
    where: { userId, status: "in_progress" },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

/**
 * Create an Akinator game. Free users pay AKINATOR_COST_PER_GAME up front,
 * debited atomically inside the same transaction that creates the game
 * (same pattern as POST /api/morpion) so a mid-write crash can't take the
 * Neurons without handing back a game.
 */
export async function POST() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionStatus: true, premiumUntil: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const isPro = isEffectivelyPro(user);

    // One in-progress game at a time, for every user (Pro or not) -- see
    // the equivalent guard in POST /api/morpion for the reasoning.
    const openGame = await findOpenGame(prisma, userId);
    if (openGame) {
      return NextResponse.json({ gameId: openGame.id });
    }

    // Pro's first *completed* game of the day is free (row written on
    // completion in [gameId]/guess/route.ts). FREE users always pay.
    const freeQuotaUsed =
      isPro &&
      (await prisma.userDailyFreeGame.findUnique({
        where: {
          userId_gameKey_date: { userId, gameKey: "akinator", date: getTodayDateKey() },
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
          type: "spend_akinator",
          cost: AKINATOR_COST_PER_GAME,
          gameKey: "akinator",
        });
        if (!paid) throw new Error("INSUFFICIENT_NEURONS");
      }

      const characterKey = getRandomCharacterKey();
      return tx.akinatorGame.create({
        data: { userId, characterKey, imageUrl: getImageUrl(characterKey), conversation: "[]" },
        select: { id: true },
      });
    });

    await trackFunnelEvent("account_game", userId);

    return NextResponse.json({ gameId: game.id });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_NEURONS") {
      return NextResponse.json({ error: "INSUFFICIENT_NEURONS" }, { status: 402 });
    }
    reportRouteError("POST /api/akinator", error);
    return NextResponse.json({ error: "Failed to create game" }, { status: 500 });
  }
}
