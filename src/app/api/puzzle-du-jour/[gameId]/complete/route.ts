import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { calculateLevel } from "@/lib/xp";
import { PUZZLE_DU_JOUR_XP } from "@/lib/puzzleDuJour";
import { lockUser } from "@/lib/userLock";

export async function POST(_req: Request, { params }: { params: Promise<{ gameId: string }> }) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;
  const { gameId } = await params;

  const game = await prisma.puzzleDuJourGame.findUnique({ where: { id: gameId } });
  if (!game || game.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Idempotent: replaying the request (double-submit, retry) never
  // re-awards XP.
  if (game.status === "completed") {
    return NextResponse.json({ success: true, xpEarned: game.xpEarned, alreadyCompleted: true });
  }

  const xpEarned = PUZZLE_DU_JOUR_XP[game.difficulty];

  const newXp = await prisma.$transaction(async (tx) => {
    // Only the request that moves the row out of in_progress credits XP:
    // simultaneous ones wait at the lock, then match nothing.
    await lockUser(tx, userId);
    const flipped = await tx.puzzleDuJourGame.updateMany({
      where: { id: gameId, status: "in_progress" },
      data: { status: "completed", completedAt: new Date(), xpEarned },
    });
    if (flipped.count === 0) return null;

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: { xp: { increment: xpEarned } },
      select: { xp: true, level: true },
    });

    const newLevel = calculateLevel(updatedUser.xp);
    if (newLevel !== updatedUser.level) {
      await tx.user.update({ where: { id: userId }, data: { level: newLevel } });
    }

    return updatedUser.xp;
  });

  if (newXp === null) {
    return NextResponse.json({ success: true, xpEarned, alreadyCompleted: true });
  }
  return NextResponse.json({ success: true, xpEarned, totalXp: newXp });
}
