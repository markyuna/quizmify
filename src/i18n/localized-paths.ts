import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales";

/** Safe to import from the browser, the server and src/proxy.ts. */

/** Request header src/proxy.ts sets on /es/... and /en/... pages. */
export const LOCALE_HEADER = "x-quizmify-locale";

/**
 * Public pages with an address per language, so search engines can index each
 * one: French at /about, Spanish at /es/about, English at /en/about. Every
 * other page has a single address and follows the language cookie.
 */
export const LOCALIZED_PATHS = [
  "/",
  "/categories",
  "/games",
  // Paths of GAME_PAGES (src/lib/games/gamePages.ts).
  "/games/word-of-day",
  "/games/photo-of-day",
  "/games/math-target",
  "/daily-challenge",
  "/peintre",
  "/puzzle-du-jour",
  "/morpion",
  "/akinator",
  "/crucigrama",
  "/quel-animal-es-tu",
  "/about",
  "/contact",
  "/mentions-legales",
  "/confidentialite",
  "/cgu-cgv",
] as const;
const CATEGORY_PATH = /^\/quiz\/categoria\/[^/]+$/;

const PREFIXED_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);

export function isLocalizedPath(pathname: string): boolean {
  return (LOCALIZED_PATHS as readonly string[]).includes(pathname) || CATEGORY_PATH.test(pathname);
}

/** "/es/about" -> { locale: "es", pathname: "/about" }. Null locale without a prefix. */
export function splitLocale(pathname: string): { locale: Locale | null; pathname: string } {
  const locale = PREFIXED_LOCALES.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  return locale
    ? { locale, pathname: pathname.slice(locale.length + 1) || "/" }
    : { locale: null, pathname };
}

/** Address of a page in a language. Returned as is when the page only has one. */
export function localizePath(href: string, locale: string): string {
  const pathname = href.split(/[?#]/)[0];
  if (locale === DEFAULT_LOCALE || !isLocalizedPath(pathname)) return href;
  return `/${locale}${pathname === "/" ? "" : pathname}${href.slice(pathname.length)}`;
}

/** Every language's address of a page, for hreflang. */
export function languageAlternates(pathname: string, origin = ""): Record<string, string> {
  return {
    ...Object.fromEntries(LOCALES.map((locale) => [locale, origin + localizePath(pathname, locale)])),
    // Without a prefix, a page follows the visitor's own language.
    "x-default": origin + pathname,
  };
}
