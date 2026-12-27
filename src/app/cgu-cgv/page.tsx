import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollText } from "lucide-react";

import LegalPage from "@/components/LegalPage";
import { cguCgvContent } from "@/content/legal/cgu-cgv";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("cgu.title"),
    description: t("cgu.description"),
    alternates: await localizedAlternates("/cgu-cgv"),
  };
}

export default async function CguCgvPage() {
  const locale = await getRequestLocale();

  return (
    <LegalPage
      path="/cgu-cgv"
      icon={ScrollText}
      iconClassName="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
      content={cguCgvContent[locale]}
    />
  );
}
