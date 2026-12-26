import type { Metadata } from "next";

import AkinatorCreation from "@/components/AkinatorCreation";
import GameIntro from "@/components/games/GameIntro";
import { gamePageMetadata } from "@/lib/games/gamePageMetadata";
import { getAuthSession } from "@/lib/nextauth";

export function generateMetadata(): Promise<Metadata> {
  return gamePageMetadata("akinator");
}

export default async function AkinatorPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) return <GameIntro gameKey="akinator" />;

  return <AkinatorCreation />;
}
