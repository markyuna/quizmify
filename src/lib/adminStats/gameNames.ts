import type { getTranslations } from "next-intl/server";

import { getGameByKey } from "@/lib/games/allGames";
import type { GameKind } from "./activity";

/** `t` is a translator with no namespace: the names live in several. */
export function gameName(kind: GameKind, t: Awaited<ReturnType<typeof getTranslations<never>>>): string {
  switch (kind) {
    case "quiz":
    case "guest-quiz":
    case "mistakes":
    case "daily-challenge":
      return t(`AdminGames.kinds.${kind}`);
    default: {
      const game = getGameByKey(kind);
      return game ? t(`${game.i18nNamespace}.${game.i18nKey}`) : kind;
    }
  }
}
