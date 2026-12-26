import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { localizedAlternates } from "@/i18n/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    // The root layout already applies the "%s | Quizmify" template, so a plain
    // "Games" here renders as "Games | Quizmify" -- not "Games | Quizmify | Quizmify".
    title: t("games.title"),
    // One canonical for every ?game=... variant, so the daily game deep links
    // consolidate onto the /games index instead of competing with it.
    alternates: await localizedAlternates("/games"),
  };
}

// A separate server-component layout purely so `metadata` can be exported --
// the page itself is "use client" (useState/useSearchParams/useSession),
// and a client component can't export metadata directly.
export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
