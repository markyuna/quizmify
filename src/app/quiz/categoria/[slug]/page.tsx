import Image from "next/image";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LayoutGrid, ListChecks, Play, Sparkles } from "lucide-react";

import { CATEGORY_QUESTIONS } from "@/content/categoryQuestions";
import { CATEGORIES, PERSONALITY_CATEGORY_SLUG, getCategoryBySlug, getOtherCategories } from "@/lib/categories";
import { getCategoryTopics } from "@/lib/categoryTopics";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";
import CategoryBreadcrumb from "@/components/category/CategoryBreadcrumb";
import CategoryPhotoCard from "@/components/category/CategoryPhotoCard";
import CategoryQuizList from "@/components/category/CategoryQuizList";
import CategorySampleQuestions, { SAMPLE_QUESTIONS_ID } from "@/components/category/CategorySampleQuestions";
import PersonalityTestPromo from "@/components/category/PersonalityTestPromo";
import GameCarousel from "@/components/games/GameCarousel";
import SectionHeading from "@/components/home/SectionHeading";
import Link from "@/components/LocaleLink";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";

// "Qui est le peintre?" was a quiz of the arts category before becoming a
// game of its own. Its topic is still in the catalog: send it to the game.
const PEINTRE_TOPIC = "Qui est le peintre?";

const OTHER_CATEGORIES_COUNT = 8;

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    const tNotFound = await getTranslations("NotFound");
    return { title: tNotFound("title") };
  }

  const t = await getTranslations("Categories");

  return {
    title: t(`${slug}.seoTitle`),
    description: t(`${slug}.seoDescription`),
    alternates: await localizedAlternates(`/quiz/categoria/${category.slug}`),
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const locale = await getRequestLocale();
  const [rows, t, tPage, tList, tSection, tTest] = await Promise.all([
    getCategoryTopics(category.slug, locale),
    getTranslations("Categories"),
    getTranslations("CategoryPage"),
    getTranslations("CategoryQuizList"),
    getTranslations("CategoriesSection"),
    getTranslations("MascotDiscoveryNudge"),
  ]);

  const name = t(`${category.slug}.name`);
  const questions = CATEGORY_QUESTIONS[category.slug];
  const isPersonality = category.slug === PERSONALITY_CATEGORY_SLUG;
  const topics = rows.map((row) => {
    const isPeintre = row.topicNormalized === PEINTRE_TOPIC;
    return {
      id: row.id,
      label: row.displayLabel,
      href: isPeintre
        ? "/peintre"
        : `/quiz?topic=${encodeURIComponent(row.displayLabel)}&category=${category.slug}&difficulty=${row.difficulty}`,
      difficulty: isPeintre ? null : row.difficulty,
      trending: row.trending,
    };
  });

  return (
    <div className="space-y-8 md:space-y-12">
      <div>
        <CategoryBreadcrumb name={name} />

        <header className="relative isolate overflow-hidden rounded-3xl bg-slate-900 p-5 shadow-xl shadow-black/10 sm:p-8 lg:p-12">
          <Image
            src={category.heroImage}
            alt={name}
            fill
            preload
            className="-z-20 object-cover"
            sizes="(min-width: 1280px) 1216px, 100vw"
          />
          {/* The text covers the whole picture on phones, its left side from md. */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/90 via-slate-950/80 to-slate-950/65 md:bg-gradient-to-r md:to-slate-950/20" />

          <div className="md:max-w-[60%]">
            <h1 className="text-balance text-2xl font-black tracking-tight text-white sm:text-4xl">
              {t(`${category.slug}.seoTitle`)}
            </h1>
            <p className="mt-2 text-pretty text-sm leading-6 text-slate-100 sm:text-base">
              {t(`${category.slug}.seoDescription`)}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button asChild>
                {isPersonality ? (
                  <Link href="/quel-animal-es-tu">{tTest("ctaLabel")}</Link>
                ) : (
                  <NextLink href={`/quiz?topic=${encodeURIComponent(name)}&category=${category.slug}`}>
                    <Play className="mr-2 h-4 w-4" aria-hidden="true" />
                    {tPage("playNow")}
                  </NextLink>
                )}
              </Button>
              {questions && (
                <Button
                  asChild
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white backdrop-blur hover:border-white/60 hover:bg-white/20 dark:border-white/30 dark:bg-white/10 dark:hover:border-white/60 dark:hover:bg-white/20"
                >
                  <a href={`#${SAMPLE_QUESTIONS_ID}`}>{tPage("seeQuestions", { count: questions.length })}</a>
                </Button>
              )}
            </div>
          </div>
        </header>
      </div>

      {isPersonality && <PersonalityTestPromo />}

      {(topics.length > 0 || !isPersonality) && (
        <section aria-labelledby="category-topics">
          {topics.length > 0 ? (
            <>
              <SectionHeading
                id="category-topics"
                icon={ListChecks}
                title={tList("heading", { count: topics.length })}
              />
              <CategoryQuizList items={topics} />
            </>
          ) : (
            <p id="category-topics" className="text-center text-sm text-slate-600 dark:text-slate-300">
              {tList("emptyState")}
            </p>
          )}

          <div className="mt-3 flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-violet-300 bg-violet-50/60 p-4 text-center dark:border-violet-500/30 dark:bg-violet-500/10 md:flex-row md:text-left">
            <p className="text-pretty text-sm font-medium text-slate-700 dark:text-slate-200">{tList("notFoundPrompt")}</p>
            <Button asChild variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal">
              <NextLink href={`/quiz?category=${category.slug}`}>
                <Sparkles className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
                {tList("createCustomQuizCta")}
              </NextLink>
            </Button>
          </div>
        </section>
      )}

      {questions && (
        <CategorySampleQuestions category={category} name={name} locale={locale} questions={questions} />
      )}

      <section aria-labelledby="other-categories">
        <SectionHeading
          id="other-categories"
          icon={LayoutGrid}
          title={tPage("otherCategories")}
          action={{ href: "/categories", label: tSection("seeAll") }}
        />
        {/* Phones: one row that scrolls sideways, bleeding to the screen edge. */}
        <Reveal
          stagger
          className="no-scrollbar -mx-4 grid snap-x scroll-px-4 auto-cols-[minmax(8.5rem,42%)] grid-flow-col gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:auto-cols-[minmax(8.5rem,28%)] sm:px-6 md:mx-0 md:grid-flow-row md:auto-cols-auto md:grid-cols-4 md:overflow-visible md:p-0"
        >
          {getOtherCategories(category, OTHER_CATEGORIES_COUNT).map((entry) => (
            <CategoryPhotoCard
              key={entry.slug}
              category={entry}
              name={t(`${entry.slug}.name`)}
              className="snap-start"
            />
          ))}
        </Reveal>
      </section>

      <GameCarousel />
    </div>
  );
}
