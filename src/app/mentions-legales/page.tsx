import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import LegalPage from "@/components/LegalPage";
import { mentionsLegalesContent } from "@/content/legal/mentions-legales";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("mentionsLegales.title"),
    description: t("mentionsLegales.description"),
    alternates: {
      canonical: "/mentions-legales",
    },
  };
}

export default async function MentionsLegalesPage() {
  const locale = await getRequestLocale();

  return <LegalPage content={mentionsLegalesContent[locale]} />;
}
