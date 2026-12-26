import { cookies, headers } from "next/headers";

import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./locales";
import { LOCALE_HEADER } from "./localized-paths";

export async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  // /es/... and /en/... pages: the address wins over the visitor's cookie.
  const pathLocale = requestHeaders.get(LOCALE_HEADER);
  if (isLocale(pathLocale)) return pathLocale;

  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;

  if (isLocale(cookieLocale)) return cookieLocale;

  const acceptLanguage = requestHeaders.get("accept-language") ?? "";
  const preferred = acceptLanguage.split(",")[0]?.split("-")[0];

  return isLocale(preferred) ? preferred : DEFAULT_LOCALE;
}
