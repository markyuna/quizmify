import type { Metadata } from "next";

import PeintreCreation from "@/components/PeintreCreation";
import GameIntro from "@/components/games/GameIntro";
import { gamePageMetadata } from "@/lib/games/gamePageMetadata";
import { getAuthSession } from "@/lib/nextauth";

export function generateMetadata(): Promise<Metadata> {
  return gamePageMetadata("qui-est-le-peintre");
}

export default async function PeintrePage() {
  const session = await getAuthSession();
  if (!session?.user?.id) return <GameIntro gameKey="qui-est-le-peintre" />;

  return <PeintreCreation />;
}
