import type { Metadata } from "next";

import MorpionCreation from "@/components/MorpionCreation";
import GameIntro from "@/components/games/GameIntro";
import { gamePageMetadata } from "@/lib/games/gamePageMetadata";
import { getAuthSession } from "@/lib/nextauth";

export function generateMetadata(): Promise<Metadata> {
  return gamePageMetadata("morpion");
}

export default async function MorpionPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) return <GameIntro gameKey="morpion" />;

  return <MorpionCreation />;
}
