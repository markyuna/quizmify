import GameCard from "@/components/games/GameCard";
import PuzzleDuJourGameCard from "@/components/games/PuzzleDuJourGameCard";
import type { AllGamesEntry } from "@/lib/games/allGames";

/** Grid of game tiles, for the pages about games (the homepage has its own shelf). */
export default function GameTiles({ games, isPro = false }: { games: AllGamesEntry[]; isPro?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {games.map((game) => (
        <li key={game.key} className="min-w-0">
          {game.key === "puzzle-du-jour" ? (
            <PuzzleDuJourGameCard game={game} initialIsPro={isPro} variant="tile" />
          ) : (
            <GameCard game={game} isPro={isPro} variant="tile" />
          )}
        </li>
      ))}
    </ul>
  );
}
