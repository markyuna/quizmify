import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";

import type { Game } from "@/generated/prisma/client";
import { getRequestLocale } from "@/i18n/get-locale";
import { getCategoryBySlug } from "@/lib/categories";
import { getRelatedTopics } from "@/lib/categoryTopics";
import { reportError } from "@/lib/errors/report";
import { cn } from "@/lib/utils";

type RelatedTopicsProps = {
  game: Pick<Game, "topic" | "categorySlug" | "difficulty" | "plannedQuestionCount">;
  /** Questions the game holds, when plannedQuestionCount isn't set. */
  questionCount: number;
  className?: string;
};

/**
 * Up to three other topics of the same category, to go on playing after a
 * quiz. Links to /quiz with everything prefilled, same settings as the game
 * just played. Renders nothing without a category, a match, or on an error:
 * it must never take the result screen down with it.
 */
export default async function RelatedTopics({ game, questionCount, className }: RelatedTopicsProps) {
  const category = game.categorySlug ? getCategoryBySlug(game.categorySlug) : undefined;
  if (!category) return null;

  const locale = await getRequestLocale();
  let topics: string[] = [];
  try {
    topics = await getRelatedTopics(category.slug, game.topic, locale);
  } catch (error) {
    reportError("RelatedTopics", error);
  }
  if (topics.length === 0) return null;

  const [t, tCategories] = await Promise.all([getTranslations("QuizResults"), getTranslations("Categories")]);

  return (
    <section aria-labelledby="related-topics-heading" className={cn("@container", className)}>
      <h2 id="related-topics-heading" className="text-base font-bold text-slate-900 dark:text-white">
        {t("relatedTitle", { category: tCategories(`${category.slug}.name`) })}
      </h2>
      <ul className="mt-2.5 grid gap-2 @lg:grid-cols-3">
        {topics.map((topic) => {
          const params = new URLSearchParams({
            topic,
            category: category.slug,
            amount: String(game.plannedQuestionCount ?? questionCount),
          });
          if (game.difficulty) params.set("difficulty", game.difficulty);

          return (
            <li key={topic}>
              <Link
                href={`/quiz?${params}`}
                className="card-lift sheen group flex h-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-sm dark:border-white/10 dark:bg-white/5"
              >
                <span className="text-xl" aria-hidden="true">
                  {category.icon}
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                  {topic}
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
