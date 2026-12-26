import LevelUpPaywallWrapper from "@/components/LevelUpPaywallWrapper";
import { getRequestLocale } from "@/i18n/get-locale";
import { formatPrice, getProPrice } from "@/lib/proPrice";
import { calculateLevel, isPaywallTrigger } from "@/lib/xpProgression";

/** The Pro modal, for a free account. Rendered in Suspense: it may ask Stripe for the price. */
export default async function LevelUpPaywall({ userXp }: { userXp: number }) {
  // Same check as the wrapper's, first here so nobody else waits for a price.
  if (!isPaywallTrigger(calculateLevel(userXp) + 1, false)) return null;

  const [locale, price] = await Promise.all([getRequestLocale(), getProPrice()]);
  return <LevelUpPaywallWrapper userXp={userXp} isPro={false} price={formatPrice(price, locale)} />;
}
