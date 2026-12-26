import type { Metadata } from "next";

import CrucigramaCreation from "@/components/CrucigramaCreation";
import GameIntro from "@/components/games/GameIntro";
import { gamePageMetadata } from "@/lib/games/gamePageMetadata";
import { getAuthSession } from "@/lib/nextauth";

export function generateMetadata(): Promise<Metadata> {
  return gamePageMetadata("crucigrama");
}

export default async function CrucigramaPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) return <GameIntro gameKey="crucigrama" />;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-8">
      <CrucigramaCreation />
    </div>
  );
}
