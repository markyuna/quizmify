import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { localizedAlternates } from "@/i18n/alternates";
import { GAME_PAGES, type GamePageKey } from "./gamePages";

export async function gamePageMetadata(key: GamePageKey): Promise<Metadata> {
  const { path, meta } = GAME_PAGES[key];
  const t = await getTranslations("PageMeta");
  return {
    title: t(`${meta}.title`),
    description: t(`${meta}.description`),
    alternates: await localizedAlternates(path),
  };
}
