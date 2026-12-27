import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Landmark } from "lucide-react";

import LegalPage from "@/components/LegalPage";
import { mentionsLegalesContent } from "@/content/legal/mentions-legales";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("mentionsLegales.title"),
    description: t("mentionsLegales.description"),
    alternates: await localizedAlternates("/mentions-legales"),
  };
}

export default async function MentionsLegalesPage() {
  const locale = await getRequestLocale();

  return (
    <LegalPage
      path="/mentions-legales"
      icon={Landmark}
      iconClassName="bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300"
      content={mentionsLegalesContent[locale]}
    />
  );
}
