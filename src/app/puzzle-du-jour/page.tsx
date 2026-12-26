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

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-8">
      <PuzzleDuJourCreation />
    </div>
  );
}
