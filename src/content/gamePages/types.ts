import type { GamePageKey } from "@/lib/games/gamePages";

export type GamePageContent = {
  /** One or two sentences under the title. */
  intro: string;
  /** Empty when the game already explains itself on the page (WordOfDayGuide). */
  steps: string[];
  faq: { q: string; a: string }[];
};

export type GamePagesContent = Record<GamePageKey, GamePageContent>;
