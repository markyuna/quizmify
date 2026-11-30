import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";

import { DEFAULT_LOCALE } from "@/i18n/locales";

// Brand colours: the violet matches `viewport.themeColor` (layout.tsx) and
// the icons' background; the dark background matches `--background` in
// dark mode (the app's default theme), so the install splash screen blends
// into the first paint.
const THEME_COLOR = "#7c3aed";
const BACKGROUND_COLOR = "#09090b";

// Makes Quizmify installable as a PWA ("Add to Home Screen" on iOS,
// "Install app" on Android). There is deliberately no service worker: every
// screen needs the network, and caching HTML could serve stale session data.
//
// The description is pinned to DEFAULT_LOCALE rather than the visitor's
// locale cookie: the manifest is fetched once at install time and cached by
// the browser, and reading cookies here would make the route dynamic.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations({ locale: DEFAULT_LOCALE, namespace: "PageMeta" });

  return {
    name: "Quizmify",
    short_name: "Quizmify",
    description: t("site.description"),
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: THEME_COLOR,
    background_color: BACKGROUND_COLOR,
    categories: ["education", "games"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
