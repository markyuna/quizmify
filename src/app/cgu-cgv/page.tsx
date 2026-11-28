import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import LegalPage from "@/components/LegalPage";
import { cguCgvContent } from "@/content/legal/cgu-cgv";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("cgu.title"),
    description:
      "Conditions générales d'utilisation et de vente de Quizmify.",
    alternates: {
      canonical: "/cgu-cgv",
    },
  };
}

export default async function CguCgvPage() {
  const locale = await getRequestLocale();

  return <LegalPage content={cguCgvContent[locale]} />;
}
