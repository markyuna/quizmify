"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Search, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTopicSuggestions } from "@/hooks/useTopicSuggestions";
import type { CategoryTopicLookupResponse } from "@/app/api/category-topics/lookup/route";
import type { CategoryTopicSearchResult } from "@/app/api/category-topics/search/route";

/**
 * Topic search of the /categories header, on its dark picture. Suggestions
 * come from useTopicSuggestions, shared with QuizSearchHero; the lookup below
 * is a small copy of that component's, whose mascot animations are tied to it.
 */
export default function CompactCategorySearch() {
  const t = useTranslations("CategoriesPage");
  const tGuestGames = useTranslations("GuestGames");
  const router = useRouter();
  const locale = useLocale();

  const [searchTopic, setSearchTopic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFoundTopic, setNotFoundTopic] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const { suggestions, isSearchingSuggestions, queueSuggestions, clearSuggestions } = useTopicSuggestions();

  const selectSuggestion = (suggestion: CategoryTopicSearchResult) => {
    router.push(`/quiz?topic=${encodeURIComponent(suggestion.topicDisplay)}&category=${suggestion.categorySlug}`);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = searchTopic.trim();

    if (!topic) {
      setError(tGuestGames("guestSearchEmptyTopic"));
      return;
    }

    clearSuggestions();
    setIsLoading(true);
    setError(null);
    setNotFoundTopic(null);

    try {
      const response = await fetch(
        `/api/category-topics/lookup?topic=${encodeURIComponent(topic)}&locale=${locale}`
      );
      const data: CategoryTopicLookupResponse = await response.json();

      if (data.exists && data.categorySlug) {
        router.push(`/quiz?topic=${encodeURIComponent(topic)}&category=${data.categorySlug}`);
        return;
      }

      setNotFoundTopic(topic);
    } catch (err) {
      console.error("Category search error:", err);
      setError(t("searchFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateWithAi = () => {
    const topic = (notFoundTopic ?? searchTopic).trim();
    if (!topic) return;
    router.push(`/quiz?topic=${encodeURIComponent(topic)}`);
  };

  return (
    <div className="mx-auto mt-5 max-w-xl text-left">
      <form onSubmit={handleSearch} role="search" className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label={t("searchHeading")}
            placeholder={t("searchPlaceholder")}
            value={searchTopic}
            onChange={(e) => {
              const value = e.target.value;
              setSearchTopic(value);
              setError(null);
              setNotFoundTopic(null);
              queueSuggestions(value);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={isLoading}
            autoComplete="off"
            className="h-12 w-full rounded-2xl bg-white pl-12 pr-4 text-base text-slate-900 shadow-lg outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-70"
          />

          {isFocused && searchTopic.trim().length > 0 && (isSearchingSuggestions || suggestions.length > 0) && (
            <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-slate-900">
              {isSearchingSuggestions && suggestions.length === 0 ? (
                <p className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                  {tGuestGames("quizSearchSuggestionsLoading")}
                </p>
              ) : (
                <ul className="max-h-64 overflow-y-auto py-1">
                  {suggestions.map((suggestion) => (
                    <li key={suggestion.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectSuggestion(suggestion)}
                        className="flex min-h-11 w-full items-center gap-2.5 px-4 py-2 text-left text-sm leading-5 text-slate-800 transition hover:bg-violet-50 dark:text-slate-100 dark:hover:bg-white/10"
                      >
                        <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{suggestion.topicDisplay}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <Button
          type="submit"
          size="icon"
          aria-label={t("searchSubmit")}
          disabled={isLoading || !searchTopic.trim()}
          className="h-12 w-12 shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-5 w-5" aria-hidden="true" />
          )}
        </Button>
      </form>

      <div role="status">
        {error && <p className="mt-2 text-sm text-rose-200">{error}</p>}

        {!error && notFoundTopic && (
          <div className="mt-3 flex flex-col items-center gap-3 rounded-2xl bg-white/10 p-4 text-center text-sm leading-6 text-white backdrop-blur sm:flex-row sm:justify-between sm:text-left">
            <p className="min-w-0 [overflow-wrap:anywhere]">{tGuestGames("topicNotFound", { topic: notFoundTopic })}</p>
            <Button type="button" onClick={handleCreateWithAi} className="shrink-0">
              {tGuestGames("createWithAiCta")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
