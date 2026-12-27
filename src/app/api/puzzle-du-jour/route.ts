import { NextResponse } from "next/server";
import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { trackFunnelEvent } from "@/lib/traffic/events";
import { isEffectivelyPro } from "@/lib/paywall";
import { getRequestLocale } from "@/i18n/get-locale";
import { normalizeTopic } from "@/lib/topicUtils";
import { puzzleDuJourCreateSchema } from "@/schemas/form/puzzleDuJour";
import { PUZZLE_DU_JOUR_DAILY_LIMIT, PUZZLE_DU_JOUR_GRID, getTodayDateKey } from "@/lib/puzzleDuJour";
import { generatePuzzleDuJourImage, isContentPolicyViolation } from "@/lib/puzzleDuJourImage";
import { reportError, reportRouteError } from "@/lib/errors/report";
import { lockUser } from "@/lib/userLock";

function jsonError(message: string, status: number, details?: unknown) {
  return NextResponse.json(details ? { error: message, details } : { error: message }, { status });
}

const countPlayedToday = (client: Prisma.TransactionClient, userId: string, date: string) =>
  client.puzzleDuJourGame.count({ where: { userId, date } });

/** Oldest ticket first when more than one has accumulated. */
const findTicket = (client: Prisma.TransactionClient, userId: string) =>
  client.neuronUnlock.findFirst({
    where: { userId, gameKey: "puzzleDuJour", status: "available" },
    orderBy: { purchasedAt: "asc" },
    select: { id: true },
  });

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) return jsonError("Unauthorized", 401);
    const userId = session.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionStatus: true, premiumUntil: true },
    });
    if (!user) return jsonError("Unauthorized", 401);

    const isPro = isEffectivelyPro(user);
    const date = getTodayDateKey();

    // A paid, non-expiring ticket is not subject to
    // PUZZLE_DU_JOUR_DAILY_LIMIT: that cap bounds Pro's free daily allowance.
    // Checked here to fail before paying for an image, and again below.
    if (isPro) {
      if ((await countPlayedToday(prisma, userId, date)) >= PUZZLE_DU_JOUR_DAILY_LIMIT) {
        return jsonError("PUZZLE_DU_JOUR_DAILY_LIMIT_REACHED", 403);
      }
    } else if (!(await findTicket(prisma, userId))) {
      return jsonError("PUZZLE_DU_JOUR_REQUIRES_PRO", 403);
    }

    const body = await req.json();
    const parsed = puzzleDuJourCreateSchema.parse(body);
    // `topic` is exactly what the user typed (trimmed) -- shown in the
    // puzzle's title/history. `topicNormalized` is only for cache matching
    // (see the model's own comment) and must never overwrite `topic`.
    const topic = parsed.topic.trim();
    const topicNormalized = normalizeTopic(topic);
    const language = await getRequestLocale();
    const { cols: gridCols, rows: gridRows } = PUZZLE_DU_JOUR_GRID[parsed.difficulty];

    // Reuse a previously generated image for this exact topic+language --
    // regardless of difficulty or which user generated it first -- before
    // spending money on a new one.
    const cached = await prisma.puzzleDuJourGame.findFirst({
      where: { topicNormalized, language },
      orderBy: { createdAt: "desc" },
      select: { imageUrl: true },
    });

    let imageUrl = cached?.imageUrl ?? null;
    if (!imageUrl) {
      try {
        imageUrl = await generatePuzzleDuJourImage(userId, topic);
      } catch (error) {
        if (isContentPolicyViolation(error)) {
          // Deliberately NOT counted against the daily limit -- no row is
          // ever inserted for a rejected topic.
          return jsonError("PUZZLE_DU_JOUR_TOPIC_BLOCKED", 422);
        }
        reportError("Puzzle du Jour image", error);
        return jsonError("PUZZLE_DU_JOUR_IMAGE_GENERATION_FAILED", 500);
      }
    }

    // Simultaneous requests take turns here, so each one sees the games and
    // tickets the previous one used up. One that finds nothing left has paid
    // for its image for nothing, but doesn't get a game.
    const game = await prisma.$transaction(async (tx) => {
      await lockUser(tx, userId);

      if (isPro) {
        if ((await countPlayedToday(tx, userId, date)) >= PUZZLE_DU_JOUR_DAILY_LIMIT) return null;
      } else {
        const ticket = await findTicket(tx, userId);
        if (!ticket) return null;
        await tx.neuronUnlock.update({
          where: { id: ticket.id },
          data: { status: "used", usedAt: new Date() },
        });
      }

      return tx.puzzleDuJourGame.create({
        data: {
          userId,
          date,
          topic,
          topicNormalized,
          language,
          difficulty: parsed.difficulty,
          gridCols,
          gridRows,
          imageUrl,
          status: "in_progress",
        },
      });
    });
    if (!game) {
      return jsonError(isPro ? "PUZZLE_DU_JOUR_DAILY_LIMIT_REACHED" : "PUZZLE_DU_JOUR_REQUIRES_PRO", 403);
    }

    await trackFunnelEvent("account_game", userId);

    return NextResponse.json({
      success: true,
      gameId: game.id,
      imageUrl,
      gridCols,
      gridRows,
      topic,
    });
  } catch (error) {
    reportRouteError("POST /api/puzzle-du-jour", error);
    if (error instanceof z.ZodError) return jsonError("Invalid data", 400, error.flatten());
    return jsonError("Internal server error", 500);
  }
}
