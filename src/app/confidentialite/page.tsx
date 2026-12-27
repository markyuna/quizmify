import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";

import LegalPage from "@/components/LegalPage";
import TrafficOptOutSwitch from "@/components/TrafficOptOutSwitch";
import { confidentialiteContent } from "@/content/legal/confidentialite";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("confidentialite.title"),
    description: t("confidentialite.description"),
    alternates: await localizedAlternates("/confidentialite"),
  };
}

export default async function ConfidentialitePage() {
  const locale = await getRequestLocale();

  return (
    <LegalPage
      path="/confidentialite"
      icon={ShieldCheck}
      iconClassName="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
      content={confidentialiteContent[locale]}
    >
      <TrafficOptOutSwitch />
    </LegalPage>
  );
}
