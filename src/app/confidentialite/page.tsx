import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import LegalPage from "@/components/LegalPage";
import TrafficOptOutSwitch from "@/components/TrafficOptOutSwitch";
import { confidentialiteContent } from "@/content/legal/confidentialite";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("confidentialite.title"),
    description: t("confidentialite.description"),
    alternates: {
      canonical: "/confidentialite",
    },
  };
}

export default async function ConfidentialitePage() {
  const locale = await getRequestLocale();

  return (
    <LegalPage content={confidentialiteContent[locale]}>
      <TrafficOptOutSwitch />
    </LegalPage>
  );
}
