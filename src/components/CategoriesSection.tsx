import { getTranslations } from "next-intl/server";
import { LayoutGrid } from "lucide-react";

import { getCategoryBySlug } from "@/lib/categories";
import CategoryCard from "@/components/category/CategoryCard";
import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/Reveal";

// Editorial pick spanning all CATEGORY_GROUPS -- every category except
// "tests-de-personnalite" (has its own entry point via /games). The home
// grid shows only the first HOME_VISIBLE_COUNT; the full list is /categories,
// reachable via the link next to the section title.
const FEATURED_CATEGORY_SLUGS = [
  "culture-generale",
  "histoire",
  "geographie",
  "sciences",
  "arts",
  "france",
  "informatica",
  "cinema",
  "disney",
  "harry-potter",
  "sports",
  "animaux",
  "nature",
  "langue-francaise",
  "alimentation",
  "code-de-la-route",
  "drapeaux",
  "beaute",
] as const;

// 2 rows x lg:grid-cols-8.
const HOME_VISIBLE_COUNT = 16;

const FEATURED_CATEGORIES = FEATURED_CATEGORY_SLUGS.map((slug) => getCategoryBySlug(slug))
  .filter((category) => category !== undefined)
  .slice(0, HOME_VISIBLE_COUNT);

/**
 * A plain Server Component, same shape as TopicCarousel.tsx: mobile
 * horizontal snap-scroll, desktop fixed grid.
 */
export default async function CategoriesSection() {
  const t = await getTranslations("CategoriesSection");
  const tCategories = await getTranslations("Categories");

  return (
    <section aria-labelledby="categories-section-heading">
      <Reveal>
        <SectionHeading
          id="categories-section-heading"
          icon={LayoutGrid}
          title={t("title")}
          subtitle={t("subtitle")}
          action={{ href: "/categories", label: t("seeAll") }}
        />
      </Reveal>

      {/* Phones: two rows that scroll sideways, bleeding to the screen edge.
          pt/pb leave room for the cards' hover lift inside the scroller. */}
      <Reveal
        stagger
        className="no-scrollbar -mx-4 grid snap-x scroll-px-4 auto-cols-[minmax(6.5rem,28%)] grid-flow-col grid-rows-2 gap-2.5 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid-flow-row md:auto-cols-auto md:grid-cols-4 md:grid-rows-none md:gap-3 md:overflow-visible md:p-0 lg:grid-cols-8"
      >
        {FEATURED_CATEGORIES.map((category) => (
          <div key={category.slug} className="min-w-0 snap-start">
            <CategoryCard
              icon={category.icon}
              name={tCategories(`${category.slug}.name`)}
              href={`/quiz/categoria/${category.slug}`}
            />
          </div>
        ))}
      </Reveal>
    </section>
  );
}
