import { animauxQuestions } from "./animaux";
import { codeDeLaRouteQuestions } from "./codeDeLaRoute";
import { cultureGeneraleQuestions } from "./cultureGenerale";
import { drapeauxQuestions } from "./drapeaux";
import { geographieQuestions } from "./geographie";
import { histoireQuestions } from "./histoire";
import type { SampleQuestion } from "./types";

/**
 * Reviewed questions shown with their answers on the category pages, by
 * category slug. They give search engines (and visitors) something to read
 * before playing, so every one is written and checked by hand: never fill
 * this from the AI question cache. Categories without an entry show none.
 */
export const CATEGORY_QUESTIONS: Partial<Record<string, SampleQuestion[]>> = {
  "culture-generale": cultureGeneraleQuestions,
  histoire: histoireQuestions,
  geographie: geographieQuestions,
  drapeaux: drapeauxQuestions,
  animaux: animauxQuestions,
  "code-de-la-route": codeDeLaRouteQuestions,
};
