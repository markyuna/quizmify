import type { Metadata } from "next";

import PuzzleDuJourCreation from "@/components/PuzzleDuJourCreation";
import GameIntro from "@/components/games/GameIntro";
import { gamePageMetadata } from "@/lib/games/gamePageMetadata";
import { getAuthSession } from "@/lib/nextauth";

export function generateMetadata(): Promise<Metadata> {
  return gamePageMetadata("puzzle-du-jour");
}

export default async function PuzzleDuJourPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) return <GameIntro gameKey="puzzle-du-jour" />;

  return <PuzzleDuJourCreation />;
}
