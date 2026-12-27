import type { Prisma } from "@/generated/prisma/client";

/**
 * Makes simultaneous requests of one player take turns: call it first in any
 * transaction that spends or awards something (Neurons, XP, Pro days). Until
 * that transaction ends, the others wait here, and then see what it changed.
 *
 * So read whatever decides the outcome (is the game still open? is there
 * enough balance?) after this call, not before the transaction. A condition
 * in updateMany() is not enough on its own: with relationMode = "prisma" it
 * selects the matching ids, then updates them without checking it again.
 */
export async function lockUser(tx: Prisma.TransactionClient, userId: string): Promise<void> {
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
}
