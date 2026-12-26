import type { GameKey } from "./catalog";

/**
 * Every game with a public page of its own: the three daily games, played
 * there without an account, and the games that need one, whose page
 * introduces the game to signed-out visitors (and to search engines).
 *
 * `path` must also be in LOCALIZED_PATHS (src/i18n/localized-paths.ts);
 * `meta` is the key in the PageMeta messages; the texts themselves are in
 * src/content/gamePages/.
 */
export const GAME_PAGES = {
  "word-of-day": { path: "/games/word-of-day", meta: "wordOfDay" },
  "photo-of-day": { path: "/games/photo-of-day", meta: "photoOfDay" },
  "math-target": { path: "/games/math-target", meta: "mathTarget" },
  "daily-challenge": { path: "/daily-challenge", meta: "dailyChallenge" },
  "qui-est-le-peintre": { path: "/peintre", meta: "peintre" },
  "puzzle-du-jour": { path: "/puzzle-du-jour", meta: "puzzleDuJour" },
  morpion: { path: "/morpion", meta: "morpion" },
  akinator: { path: "/akinator", meta: "akinator" },
  crucigrama: { path: "/crucigrama", meta: "crucigrama" },
} as const;

export type GamePageKey = keyof typeof GAME_PAGES;
export type IntroGameKey = Exclude<GamePageKey, GameKey>;
