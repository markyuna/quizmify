import { getTranslations } from "next-intl/server";
import { Gamepad2 } from "lucide-react";

import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { isEffectivelyPro } from "@/lib/paywall";
import { ALL_GAMES } from "@/lib/games/allGames";
import GameCard from "@/components/games/GameCard";
import PuzzleDuJourGameCard from "@/components/games/PuzzleDuJourGameCard";
import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/Reveal";

/**
 * A plain Server Component listing every game (ALL_GAMES) as
 * <GameCard> tiles: two sideways-scrolling rows on phones, a grid from md. isPro is read from the DB directly (same as
 * ProStatusBanner.tsx) so the Pro/Neuron badges are correct without a
 * client-side eligibility fetch. Access gating lives on each game's route.
 */
export default async function GameCarousel() {
  const t = await getTranslations("GuestGames");

  const session = await getAuthSession();
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscriptionStatus: true, premiumUntil: true },
      })
    : null;
  const isLoggedIn = !!session?.user;
  const isPro = user ? isEffectivelyPro(user) : false;

  return (
    <section aria-labelledby="guest-games-heading">
      <Reveal>
        <SectionHeading
          id="guest-games-heading"
          icon={Gamepad2}
          title={isLoggedIn ? t("homeTitle") : t("carouselTitle")}
          subtitle={isLoggedIn ? t("homeSubtitle") : t("carouselSubtitle")}
        />
      </Reveal>

      <Reveal
        stagger
        className="no-scrollbar -mx-4 grid snap-x scroll-px-4 auto-cols-[minmax(7rem,31%)] grid-flow-col grid-rows-2 gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:auto-cols-[minmax(7rem,22%)] sm:px-6 md:mx-0 md:grid-flow-row md:auto-cols-auto md:grid-cols-4 md:grid-rows-none md:overflow-visible md:p-0 lg:grid-cols-8"
      >
        {ALL_GAMES.map((game) => (
          <div key={game.key} className="min-w-0 snap-start">
            {game.key === "puzzle-du-jour" ? (
              <PuzzleDuJourGameCard game={game} initialIsPro={isPro} variant="tile" />
            ) : (
              <GameCard game={game} isPro={isPro} variant="tile" />
            )}
          </div>
        ))}
      </Reveal>
    </section>
  );
}
