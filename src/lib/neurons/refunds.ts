import Stripe from "stripe";

import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { reportError } from "@/lib/errors/report";
import { getStripe } from "@/lib/stripe";
import { lockUser } from "@/lib/userLock";

import { getReturnDeadline, getWholePacks } from "./lots";
import { NEURON_PACK_REFUND_DAYS } from "./shop";

export type RecentPack = {
  id: string;
  neurons: number;
  amountCents: number;
  currency: string;
  boughtAt: Date;
  /** The last moment to withdraw. */
  deadline: Date;
  /** "used": some of its Neurons are spent. "pending": returned, the money isn't sent yet. */
  state: "returnable" | "used" | "pending";
};

/** Packs that can still be returned, or whose return isn't finished. Newest first. */
export async function getRecentPacks(
  client: Prisma.TransactionClient | PrismaClient,
  userId: string,
  now = new Date()
): Promise<RecentPack[]> {
  const credited = await client.neuronPurchase.findMany({
    where: { userId, status: { in: ["completed", "refunding", "refunded"] } },
    orderBy: [{ completedAt: "asc" }, { id: "asc" }],
  });
  const recent = credited.flatMap((purchase) => {
    const boughtAt = purchase.completedAt ?? purchase.createdAt;
    const deadline = getReturnDeadline(boughtAt, NEURON_PACK_REFUND_DAYS);
    const open = purchase.status === "refunding" || (purchase.status === "completed" && now < deadline);
    return open ? [{ purchase, boughtAt, deadline }] : [];
  });
  if (recent.length === 0) return [];

  // One at a time: inside a transaction both share a connection.
  const rows = await client.neuronTransaction.findMany({
    where: { userId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { type: true, amount: true, relatedGameId: true },
  });
  const user = await client.user.findUnique({ where: { id: userId }, select: { neuronsBalance: true } });
  const whole = getWholePacks(
    rows,
    credited.map(({ id, neuronAmount }) => ({ id, neurons: neuronAmount }))
  );

  return recent.reverse().map(({ purchase, boughtAt, deadline }) => ({
    id: purchase.id,
    neurons: purchase.neuronAmount,
    amountCents: purchase.amountCents,
    currency: purchase.currency,
    boughtAt,
    deadline,
    state:
      purchase.status === "refunding"
        ? ("pending" as const)
        : whole.has(purchase.id) && (user?.neuronsBalance ?? 0) >= purchase.neuronAmount
          ? ("returnable" as const)
          : ("used" as const),
  }));
}

export type PackReturn =
  | { status: "refused"; reason: "NOT_FOUND" | "USED" }
  | {
      /** "pending": the return is registered but Stripe didn't take the refund. */
      status: "refunded" | "pending";
      /** Set on the call that registered the return, to notify once. */
      registered: { neurons: number; amountCents: number; currency: string } | null;
    };

/**
 * Withdraws the player from a pack purchase: takes its Neurons back, then
 * refunds the money. The Neurons go first, so they can't be spent meanwhile.
 * Safe to call again for a return that stayed "pending".
 */
export async function returnPack(userId: string, purchaseId: string): Promise<PackReturn> {
  const claim = await prisma.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const purchase = await tx.neuronPurchase.findFirst({ where: { id: purchaseId, userId } });
    if (!purchase) return null;
    if (purchase.status === "refunded" || purchase.status === "refunding") {
      return { purchase, first: false };
    }

    const pack = (await getRecentPacks(tx, userId)).find((recent) => recent.id === purchaseId);
    if (!pack) return null;
    if (pack.state !== "returnable") return "USED" as const;

    await tx.neuronTransaction.create({
      data: {
        userId,
        type: "purchase",
        amount: -purchase.neuronAmount,
        gameKey: purchase.packageKey,
        relatedGameId: purchase.id,
      },
    });
    await tx.user.update({
      where: { id: userId },
      data: { neuronsBalance: { decrement: purchase.neuronAmount } },
    });
    await tx.neuronPurchase.update({ where: { id: purchase.id }, data: { status: "refunding" } });
    return { purchase, first: true };
  });

  if (claim === null) return { status: "refused", reason: "NOT_FOUND" };
  if (claim === "USED") return { status: "refused", reason: "USED" };

  const { purchase, first } = claim;
  const registered = first
    ? { neurons: purchase.neuronAmount, amountCents: purchase.amountCents, currency: purchase.currency }
    : null;
  if (purchase.status === "refunded") return { status: "refunded", registered };

  if (!(await refundPayment(purchase.id, purchase.stripeSessionId))) return { status: "pending", registered };
  await prisma.neuronPurchase.update({ where: { id: purchase.id }, data: { status: "refunded" } });
  return { status: "refunded", registered };
}

/**
 * Refunds a checkout in full. Stripe never returns more than was paid, so
 * repeating it is harmless, also after a refund made by hand.
 */
async function refundPayment(purchaseId: string, stripeSessionId: string): Promise<boolean> {
  try {
    const stripe = getStripe();
    const { payment_intent: intent } = await stripe.checkout.sessions.retrieve(stripeSessionId);
    if (!intent) throw new Error("Checkout session without a payment");
    const refund = await stripe.refunds.create({
      payment_intent: typeof intent === "string" ? intent : intent.id,
      reason: "requested_by_customer",
      metadata: { purchaseId },
    });
    if (refund.status === "failed" || refund.status === "canceled") throw new Error(`Refund ${refund.status}`);
    return true;
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError && error.code === "charge_already_refunded") return true;
    reportError("Pack refund", error, purchaseId);
    return false;
  }
}
