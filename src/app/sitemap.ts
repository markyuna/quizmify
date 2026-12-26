import type { MetadataRoute } from "next";

import { LOCALES } from "@/i18n/locales";
import { languageAlternates, LOCALIZED_PATHS, localizePath } from "@/i18n/localized-paths";
import { CATEGORIES } from "@/lib/categories";
import { getSiteUrl } from "@/lib/site";

/** Public pages with a single address. */
const OTHER_PATHS = ["/upgrade", "/contact", "/cgu-cgv", "/confidentialite", "/mentions-legales"];

// No `lastModified`: we don't track it, and search engines stop trusting a
// date that changes on every request.
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  // CATEGORIES (src/lib/categories.ts) is the source of truth for the slugs:
  // there's no Category table in Prisma.
  const localizedPaths = [
    ...LOCALIZED_PATHS,
    ...CATEGORIES.map((category) => `/quiz/categoria/${category.slug}`),
  ];

  return [
    ...localizedPaths.flatMap((path) =>
      LOCALES.map((locale) => ({
        url: siteUrl + localizePath(path, locale),
        alternates: { languages: languageAlternates(path, siteUrl) },
      }))
    ),
    ...OTHER_PATHS.map((path) => ({ url: siteUrl + path })),
  ];
}
