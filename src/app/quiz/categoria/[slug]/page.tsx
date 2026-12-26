import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowDown } from "lucide-react";

import { CATEGORY_QUESTIONS } from "@/content/categoryQuestions";
import { CATEGORIES, getCategoryBySlug } from "@/lib/categories";
import { getCategoryTopics } from "@/lib/categoryTopics";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";
import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { isEffectivelyPro } from "@/lib/paywall";
import CategoryBreadcrumb from "@/components/category/CategoryBreadcrumb";
import CategoryQuizList from "@/components/category/CategoryQuizList";
import CategorySampleQuestions, { SAMPLE_QUESTIONS_ID } from "@/components/category/CategorySampleQuestions";
import CategorySidebar from "@/components/category/CategorySidebar";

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
  const [items, t, tGroups] = await Promise.all([
    getCategoryTopics(category.slug, locale),
    getTranslations("Categories"),
    getTranslations("CategoryGroups"),
  ]);
  const tQuestions = await getTranslations("CategoryQuestions");
  const questions = CATEGORY_QUESTIONS[category.slug];

  // Resolve Pro status server-side (same pattern as GameCarousel /
  // GamesSidebarSection) so the sidebar's game badges are correct on first
  // paint -- no client eligibility fetch, no cost-badge flash for Pro. The
  // page is already dynamically rendered (getRequestLocale reads cookies).
  const session = await getAuthSession();
  const sidebarUser = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscriptionStatus: true, premiumUntil: true },
      })
    : null;
  const isPro = sidebarUser ? isEffectivelyPro(sidebarUser) : false;

  const name = t(`${category.slug}.name`);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:py-8 md:px-8">
      <CategoryBreadcrumb group={tGroups(category.group)} name={name} />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-balance text-slate-900 dark:text-white sm:text-3xl">
            {t(`${category.slug}.seoTitle`)}
          </h1>

          <div className="relative mt-4 h-48 w-full overflow-hidden rounded-3xl bg-slate-100 dark:bg-white/10 sm:h-64">
            <Image
              src={category.heroImage}
              alt={name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 800px"
            />
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            {t(`${category.slug}.seoDescription`)}
          </p>

          {questions && (
            <a
              href={`#${SAMPLE_QUESTIONS_ID}`}
              className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300"
            >
              {tQuestions("jump", { count: questions.length })}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          <div className="mt-6">
            <CategoryQuizList category={category} items={items} />
          </div>

          {questions && (
            <CategorySampleQuestions category={category} name={name} locale={locale} questions={questions} />
          )}
        </div>

        <CategorySidebar isPro={isPro} />
      </div>
    </main>
  );
}
