import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

import { languageAlternates, localizePath } from "./localized-paths";

/** `alternates` metadata of a page listed in LOCALIZED_PATHS. */
export async function localizedAlternates(pathname: string): Promise<Metadata["alternates"]> {
  return {
    // The language being shown, not the address used: "/about" read in Spanish
    // is a copy of "/es/about".
    canonical: localizePath(pathname, await getLocale()),
    languages: languageAlternates(pathname),
  };
}
