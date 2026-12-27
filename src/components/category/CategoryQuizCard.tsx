"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Flame } from "lucide-react";

import { cn } from "@/lib/utils";

/** The little a card needs of a CategoryTopic row, so the page doesn't send the rest. */
export type CategoryTopicItem = {
  id: string;
  label: string;
  href: string;
  /** Null when the card opens a game that isn't an AI quiz. */
  difficulty: string | null;
  trending: boolean;
};

// Same labels as QuizCreation's difficulty picker, from its namespace.
export const DIFFICULTIES = [
  { key: "easy", labelKey: "difficultyEasy", dot: "bg-emerald-500" },
  { key: "medium", labelKey: "difficultyMedium", dot: "bg-amber-500" },
  { key: "hard", labelKey: "difficultyHard", dot: "bg-rose-500" },
] as const;

/** One topic: opens the quiz creation page with topic, category and difficulty filled in. */
export default function CategoryQuizCard({ topic }: { topic: CategoryTopicItem }) {
  const t = useTranslations("CategoryQuizList");
  const tDifficulty = useTranslations("QuizCreation");
  const difficulty = DIFFICULTIES.find((entry) => entry.key === topic.difficulty);

  return (
    <Link
      href={topic.href}
      // A page can list twenty of these, all leading to the same form.
      prefetch={false}
      className="card-lift sheen group flex h-full min-h-[4.25rem] items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-white/10 dark:bg-white/5"
    >
      <div className="min-w-0 flex-1">
        <h3 className="text-pretty text-sm font-bold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
          {topic.label}
        </h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs leading-4 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn("h-2 w-2 shrink-0 rounded-full", difficulty?.dot ?? "bg-violet-500")}
              aria-hidden="true"
            />
            {difficulty ? tDifficulty(difficulty.labelKey) : t("game")}
          </span>
          {topic.trending && (
            <span className="inline-flex items-center gap-1 font-semibold text-orange-700 dark:text-orange-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {t("trending")}
            </span>
          )}
        </p>
      </div>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 transition-colors duration-300 group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-500/20 dark:text-violet-200">
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
