import type { ComponentProps } from "react";
import NextLink from "next/link";
import { useLocale } from "next-intl";

import { localizePath } from "@/i18n/localized-paths";

/**
 * next/link that keeps the visitor (and crawlers) on the addresses of the
 * current language. Paths without one per language are left untouched.
 */
export default function LocaleLink({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return <NextLink href={typeof href === "string" ? localizePath(href, locale) : href} {...props} />;
}
