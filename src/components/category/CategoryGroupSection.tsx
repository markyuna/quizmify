import { getTranslations } from "next-intl/server";
import { Clapperboard, Coffee, GraduationCap, Leaf, type LucideIcon } from "lucide-react";

import CategoryPhotoCard from "@/components/category/CategoryPhotoCard";
import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/Reveal";
import { PERSONALITY_CATEGORY_SLUG, type CategoryGroupEntry, type CategoryGroupKey } from "@/lib/categories";

const GROUP_ICONS: Record<CategoryGroupKey, LucideIcon> = {
  "culture-savoir": GraduationCap,
  divertissement: Clapperboard,
  "sports-nature": Leaf,
  "vie-quotidienne": Coffee,
};

type CategoryGroupSectionProps = {
  entry: CategoryGroupEntry;
  countsBySlug: Record<string, number>;
};

export default async function CategoryGroupSection({ entry, countsBySlug }: CategoryGroupSectionProps) {
  const [t, tGroups, tCategories, tTest] = await Promise.all([
    getTranslations("CategoriesPage"),
    getTranslations("CategoryGroups"),
    getTranslations("Categories"),
    getTranslations("PersonalityTests.quelAnimalEsTu"),
  ]);
  const headingId = `category-group-${entry.group}`;

  return (
    <section aria-labelledby={headingId}>
      <SectionHeading id={headingId} icon={GROUP_ICONS[entry.group]} title={tGroups(entry.group)} />
      <Reveal stagger className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {entry.categories.map((category) => (
          <CategoryPhotoCard
            key={category.slug}
            category={category}
            name={tCategories(`${category.slug}.name`)}
            // It holds a test, not topics: "0 topics" would look unfinished.
            label={
              category.slug === PERSONALITY_CATEGORY_SLUG
                ? tTest("pageTitle")
                : t("topicCount", { count: countsBySlug[category.slug] ?? 0 })
            }
          />
        ))}
      </Reveal>
    </section>
  );
}
