"use client";

import { useSession } from "next-auth/react";

import MathTargetCard from "@/components/games/MathTargetCard";
import PhotoOfDayCard from "@/components/games/PhotoOfDayCard";
import WordOfDayCard from "@/components/games/WordOfDayCard";
import type { GameKey } from "@/lib/games/catalog";

const CARDS = {
  "word-of-day": WordOfDayCard,
  "photo-of-day": PhotoOfDayCard,
  "math-target": MathTargetCard,
} satisfies Record<GameKey, React.ComponentType<{ isAuthenticated: boolean }>>;

/** The playable part of /games/<key>. */
export default function DailyGame({ gameKey }: { gameKey: GameKey }) {
  const { data: session } = useSession();
  const Card = CARDS[gameKey];
  return <Card isAuthenticated={!!session?.user} />;
}
