"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

type TopicSuggestionsProps = {
  /** Popular topics in the visitor's language; empty when there are none yet. */
  topicsPromise: Promise<string[]>;
  onPick: (topic: string) => void;
};

/** One row of topics to pick from, scrolling sideways. Suspends until they're known. */
export default function TopicSuggestions({ topicsPromise, onPick }: TopicSuggestionsProps) {
  const t = useTranslations("QuizCreation");
  const popular = React.use(topicsPromise);
  const topics = popular.length > 0 ? popular : (t.raw("topicFallbacks") as string[]);

  return (
    <div
      role="group"
      aria-label={t("topicSuggestions")}
      className="no-scrollbar -mx-4 flex h-9 items-center gap-1.5 overflow-x-auto px-4 sm:-mx-5 sm:px-5 lg:mx-0 lg:h-auto lg:flex-wrap lg:px-0"
    >
      {topics.map((topic) => (
        <button
          key={topic}
          type="button"
          onClick={() => onPick(topic)}
          className="h-8 shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 motion-safe:active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-violet-500/30 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
        >
          {topic}
        </button>
      ))}
    </div>
  );
}
