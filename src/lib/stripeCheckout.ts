import Stripe from "stripe";

import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

type Buyer = {
  id: string;
  email: string | null;
  name: string | null;
  stripeCustomerId: string | null;
};

async function createCustomer({ id, email, name }: Buyer): Promise<string> {
  const customer = await getStripe().customers.create({
    email: email ?? undefined,
    name: name ?? undefined,
    metadata: { userId: id },
  });
  await prisma.user.update({ where: { id }, data: { stripeCustomerId: customer.id } });
  return customer.id;
}

/** Stripe doesn't have the customer we saved: created in test mode, or deleted there since. */
function isUnknownCustomer(error: unknown): boolean {
  return (
    error instanceof Stripe.errors.StripeInvalidRequestError &&
    error.code === "resource_missing" &&
    error.param === "customer"
  );
}

/**
 * Opens a Stripe Checkout session for a player. Pro and the Neuron packs share
 * one Stripe customer per player, created with the first purchase and replaced
 * if Stripe no longer knows it, so an old id can't keep anyone from paying.
 */
export async function createCheckoutSession(
  buyer: Buyer,
  params: Omit<Stripe.Checkout.SessionCreateParams, "customer">
): Promise<Stripe.Checkout.Session> {
  const open = (customer: string) => getStripe().checkout.sessions.create({ ...params, customer });

  if (!buyer.stripeCustomerId) return open(await createCustomer(buyer));
  try {
    return await open(buyer.stripeCustomerId);
  } catch (error) {
    if (!isUnknownCustomer(error)) throw error;
    return open(await createCustomer(buyer));
  }
}
