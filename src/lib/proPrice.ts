import { unstable_cache } from "next/cache";

import { reportError } from "@/lib/errors/report";
import { getStripe } from "@/lib/stripe";

export type ProPrice = { amountCents: number; currency: string };

/** Shown only when Stripe can't be asked. Same figure as the terms of sale. */
const FALLBACK_PRICE: ProPrice = { amountCents: 599, currency: "EUR" };

const readStripePrice = unstable_cache(
  async (priceId: string): Promise<ProPrice> => {
    const price = await getStripe().prices.retrieve(priceId, {}, { timeout: 3000, maxNetworkRetries: 0 });
    if (price.unit_amount === null) throw new Error("The Pro price has no fixed amount");
    return { amountCents: price.unit_amount, currency: price.currency.toUpperCase() };
  },
  ["pro-price"],
  { revalidate: 3600 }
);

/**
 * What Pro costs, read from the very Stripe price the checkout charges, so
 * no page can announce another amount or currency. Never throws.
 */
export async function getProPrice(): Promise<ProPrice> {
  try {
    return await readStripePrice(process.env.STRIPE_PRICE_ID!);
  } catch (error) {
    reportError("Pro price", error);
    return FALLBACK_PRICE;
  }
}

/** "5,99 €" in French, "€5.99" in English; whole amounts without decimals. */
export function formatPrice({ amountCents, currency }: ProPrice, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: amountCents % 100 === 0 ? 0 : 2,
  }).format(amountCents / 100);
}
