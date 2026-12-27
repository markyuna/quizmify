"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn, toSearchable } from "@/lib/utils";
import CategoryQuizCard, { DIFFICULTIES, type CategoryTopicItem } from "./CategoryQuizCard";

/** The category's topics, with a filter by word and by difficulty. */
export default function CategoryQuizList({ items }: { items: CategoryTopicItem[] }) {
  const t = useTranslations("CategoryQuizList");
  const tDifficulty = useTranslations("QuizCreation");
  const [query, setQuery] = React.useState("");
  const [difficulty, setDifficulty] = React.useState<string | null>(null);

  const available = DIFFICULTIES.filter((entry) => items.some((item) => item.difficulty === entry.key));
  const needle = toSearchable(query.trim());
  const visible = items.filter(
    (item) =>
      (!difficulty || item.difficulty === difficulty) && (!needle || toSearchable(item.label).includes(needle))
  );

  const chipClass = (active: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold transition active:scale-95",
      active
        ? "border-violet-600 bg-violet-600 text-white"
        : "border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-violet-500/15"
    );

  return (
    <>
      <div className="mb-4 flex flex-col gap-2.5 md:flex-row md:items-center">
        <div className="relative md:max-w-sm md:flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t("filterPlaceholder")}
            placeholder={t("filterPlaceholder")}
            // 16px on phones: below it, iOS zooms into the focused field.
            className="pl-11 text-base md:text-sm"
          />
        </div>

        {available.length > 1 && (
          <div role="group" aria-label={tDifficulty("difficultyLabel")} className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={difficulty === null}
              onClick={() => setDifficulty(null)}
              className={chipClass(difficulty === null)}
            >
              {t("allDifficulties")}
            </button>
            {available.map((entry) => (
              <button
                key={entry.key}
                type="button"
                aria-pressed={difficulty === entry.key}
                onClick={() => setDifficulty(entry.key)}
                className={chipClass(difficulty === entry.key)}
              >
                {tDifficulty(entry.labelKey)}
              </button>
            ))}
          </div>
        )}
      </div>

      {visible.length > 0 && (
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
            <li key={item.id} className="min-w-0">
              <CategoryQuizCard topic={item} />
            </li>
          ))}
        </ul>
      )}
      <p role="status" className={cn("text-center text-sm text-slate-600 dark:text-slate-300", visible.length === 0 && "py-6")}>
        {visible.length === 0 && t("noResults")}
      </p>
    </>
  );
}
