import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { loadSection } from "@/components/dashboard/loadSection";
import Link from "@/components/LocaleLink";
import { getCategoryBySlug } from "@/lib/categories";
import { getOrGenerateCategoryRecommendation } from "@/lib/categoryRecommendations";
import { QUEL_ANIMAL_ES_TU_IMAGES, isAnimalKey } from "@/lib/personalityTests/quelAnimalEsTu.config";
import { cn } from "@/lib/utils";

/**
 * Dashboard entry point for the personality mascot: the player's animal and
 * the three categories the engine recommends (categoryRecommendations.ts),
 * or the way into the test when there's no animal yet.
 */
export default async function PersonalityMascotCard({ userId, animal }: { userId: string; animal: string | null }) {
  const t = await getTranslations("PersonalityMascot");

  if (!animal || !isAnimalKey(animal)) {
    return (
      <Link
        href="/quel-animal-es-tu"
        className={cn("card-lift sheen group flex items-center gap-3 p-4 sm:p-5", DASHBOARD_CARD)}
      >
        <span className="text-3xl" aria-hidden="true">
          🐾
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-5 text-slate-900 dark:text-white">{t("emptyTitle")}</span>
          <span className="mt-1 block text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
            {t("emptyDescription")}
          </span>
        </span>
        <ArrowRight
          className="h-5 w-5 shrink-0 text-pink-500 transition-transform motion-safe:group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    );
  }

  const [tAnimals, tCategories, recommendation] = await Promise.all([
    getTranslations("PersonalityTests.quelAnimalEsTu"),
    getTranslations("Categories"),
    loadSection("mascot categories", () => getOrGenerateCategoryRecommendation(userId)),
  ]);
  const categories = (recommendation?.recommendedSlugs ?? []).flatMap((slug) => getCategoryBySlug(slug) ?? []);
  const name = tAnimals(`animals.${animal}.name`);

  return (
    <div className={cn("p-4 sm:p-5", DASHBOARD_CARD)}>
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-white shadow-md dark:border-white/20">
          <Image src={QUEL_ANIMAL_ES_TU_IMAGES[animal]} alt="" fill className="object-cover" sizes="48px" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-600 dark:text-slate-300">{t("mascotLabel")}</p>
          <h3 className="text-base font-bold leading-5 text-slate-900 dark:text-white">{name}</h3>
        </div>
      </div>
      {categories.length > 0 && (
        <>
          <p className="mb-2 mt-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {t("recommendationsTitle")}
          </p>
          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/quiz/categoria/${category.slug}`}
                  className="card-lift inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold leading-5 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <span aria-hidden="true">{category.icon}</span>
                  {tCategories(`${category.slug}.name`)}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
