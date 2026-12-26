import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_COOKIE, LOCALE_COOKIE_OPTIONS } from "@/i18n/locales";
import { isLocalizedPath, LOCALE_HEADER, splitLocale } from "@/i18n/localized-paths";

/**
 * Serves /es/... and /en/... with the page of the same name, in that language
 * (read back by getRequestLocale). Nothing else goes through here.
 */
export function proxy(request: NextRequest) {
  const { locale, pathname } = splitLocale(request.nextUrl.pathname);
  if (!locale) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = pathname;

  let response: NextResponse;
  if (isLocalizedPath(pathname)) {
    const headers = new Headers(request.headers);
    headers.set(LOCALE_HEADER, locale);
    response = NextResponse.rewrite(url, { request: { headers } });
  } else {
    // A page with a single address, e.g. /es/login.
    response = NextResponse.redirect(url);
  }

  // Opening the page picks the language for the rest of the site. Not on
  // background requests: LanguageSwitcher's own would be undone.
  const destination = request.headers.get("sec-fetch-dest");
  const isPageOpen = request.method === "GET" && (!destination || destination === "document");
  if (isPageOpen && request.cookies.get(LOCALE_COOKIE)?.value !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, LOCALE_COOKIE_OPTIONS);
  }
  return response;
}

export const config = {
  matcher: ["/(es|en)", "/(es|en)/:path*"],
};
