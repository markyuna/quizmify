import type { Locale } from "@/i18n/locales";

import en from "./en";
import es from "./es";
import fr from "./fr";
import type { GamePagesContent } from "./types";

/**
 * Texts of the public game pages. Kept out of messages/*.json, which are sent
 * whole to every browser: import this from Server Components only.
 */
export const GAME_PAGES_CONTENT: Record<Locale, GamePagesContent> = { fr, es, en };
