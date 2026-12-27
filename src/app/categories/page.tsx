import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import CategoryBreadcrumb from "@/components/category/CategoryBreadcrumb";
import CategoryGroupSection from "@/components/category/CategoryGroupSection";
import CompactCategorySearch from "@/components/category/CompactCategorySearch";
import GameCarousel from "@/components/games/GameCarousel";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";
import { getCategoriesGroupedByGroup } from "@/lib/categories";
import { getCategoryTopicCountsByLocale } from "@/lib/categoryTopics";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CategoriesPage");

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: await localizedAlternates("/categories"),
  };
}

export default async function CategoriesPage() {
  const [t, countsBySlug] = await Promise.all([
    getTranslations("CategoriesPage"),
    getRequestLocale().then(getCategoryTopicCountsByLocale),
  ]);

  return (
    <div className="space-y-8 md:space-y-12">
      <div>
        <CategoryBreadcrumb />

        {/* Above the sections below, which its list of suggestions can cover. */}
        <header className="relative isolate z-20 px-4 py-6 text-center sm:px-10 sm:py-10">
          {/* The picture clips itself: the header can't, or it would cut that list. */}
          <div className="absolute inset-0 -z-10 overflow-hidden rounded-3xl bg-slate-950 bg-[url('/images/dashboard_background.webp')] bg-cover bg-center shadow-xl shadow-black/10">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-950/85 via-slate-950/75 to-cyan-950/75" />
          </div>
          <h1 className="text-balance text-2xl font-black tracking-tight text-white sm:text-4xl">{t("heading")}</h1>
          <p className="mx-auto mt-2 max-w-2xl text-pretty text-sm leading-6 text-slate-200 sm:text-base">
            {t("subtitle")}
          </p>
          <CompactCategorySearch />
        </header>
      </div>

      {getCategoriesGroupedByGroup().map((entry) => (
        <CategoryGroupSection key={entry.group} entry={entry} countsBySlug={countsBySlug} />
      ))}

      <GameCarousel />
    </div>
  );
}
