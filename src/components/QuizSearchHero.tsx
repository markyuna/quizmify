"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import HeroMascot from "@/components/HeroMascot";
import { useTopicSuggestions } from "@/hooks/useTopicSuggestions";
import type { CategoryTopicLookupResponse } from "@/app/api/category-topics/lookup/route";
import type { CategoryTopicSearchResult } from "@/app/api/category-topics/search/route";

// How long the mascot stays in "thinking" pose after the user stops typing.
const THINKING_IDLE_MS = 1000;
// How long with zero interaction before the mascot taps the card edge to
// get the visitor's attention. The tap-tap-then-long-pause rhythm itself
// lives entirely in the mascot-tap/mascot-ripple CSS keyframes (globals.css)
// -- this timer only flips `attention` on, so there's a single on/off
// source of truth here instead of a chain of nested setTimeouts.
const ATTENTION_IDLE_MS = 9000;

type QuizSearchHeroProps = {
  popularTopics?: string[];
  /** Hides the first-visit hint for signed-in players. */
  isAuthenticated?: boolean;
};

export default function QuizSearchHero({ popularTopics = [], isAuthenticated = false }: QuizSearchHeroProps) {
  const t = useTranslations("GuestGames");
  const router = useRouter();
  const locale = useLocale();

  const [searchTopic, setSearchTopic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  const { suggestions, isSearchingSuggestions, queueSuggestions, clearSuggestions } = useTopicSuggestions();
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [notFoundTopic, setNotFoundTopic] = useState<string | null>(null);
  const [attention, setAttention] = useState(false);

  const thinkingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attentionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (thinkingTimeoutRef.current) clearTimeout(thinkingTimeoutRef.current);
    };
  }, []);

  // Single source of truth for the attention timer: cancels attention
  // immediately and reschedules it ATTENTION_IDLE_MS out. Called from every
  // interaction point (typing, focus, any click in the widget, submitting)
  // so there's no separate "cancel" path to keep in sync with this one.
  const resetAttentionTimer = () => {
    setAttention(false);
    if (attentionTimeoutRef.current) clearTimeout(attentionTimeoutRef.current);
    attentionTimeoutRef.current = setTimeout(() => setAttention(true), ATTENTION_IDLE_MS);
  };

  useEffect(() => {
    resetAttentionTimer();
    return () => {
      if (attentionTimeoutRef.current) clearTimeout(attentionTimeoutRef.current);
    };
  }, []);

  const selectSuggestion = (suggestion: CategoryTopicSearchResult) => {
    router.push(`/quiz?topic=${encodeURIComponent(suggestion.topicDisplay)}&category=${suggestion.categorySlug}`);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    resetAttentionTimer();
    const topic = searchTopic.trim();

    if (!topic) {
      setError(t("guestSearchEmptyTopic"));
      return;
    }

    clearSuggestions();
    setIsLoading(true);
    setError(null);
    setNotFoundTopic(null);

    try {
      // Search-first: does this topic already exist in the catalog?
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
      console.error("Search error:", err);
      setError(t("guestSearchFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateWithAi = () => {
    const topic = (notFoundTopic ?? searchTopic).trim();
    if (!topic) return;
    router.push(`/quiz?topic=${encodeURIComponent(topic)}`);
  };

  const showDropdown =
    isInputFocused && searchTopic.trim().length > 0 && (isSearchingSuggestions || suggestions.length > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="relative isolate rounded-3xl border border-violet-200/70 dark:border-violet-400/20 shadow-[0_30px_60px_-15px_rgba(124,58,237,0.3)]"
      onClick={resetAttentionTimer}
    >
      {/* Its own rounded box: the card must not clip its overflow, or the
          suggestions list would be cut off at the card's bottom edge. */}
      <div className="absolute inset-0 -z-20 rounded-[inherit] bg-gradient-to-br from-violet-100 via-white to-cyan-100 dark:from-violet-950 dark:via-slate-950 dark:to-cyan-950" />

      {/* Content */}
      <div className="relative flex flex-col items-center justify-center gap-4 p-4 sm:p-6 lg:px-8 lg:py-7">
        {/* Mascot beside the copy up to lg, above it from there on. */}
        <div className="flex w-full max-w-2xl items-center gap-4 lg:flex-col lg:gap-3">
          <HeroMascot
            thinking={isThinking}
            notFound={!!notFoundTopic}
            attention={attention}
            className="w-20 shrink-0 sm:w-28 lg:w-32"
          />

          <div className="min-w-0 flex-1 lg:text-center">
            <h2 className="text-balance text-xl font-bold leading-tight text-slate-900 dark:text-white sm:text-2xl lg:text-3xl">
              {t("quizSearchTitle")}
            </h2>
            <p className="mt-1.5 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
              {t("quizSearchSubtitle")}
            </p>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="w-full max-w-2xl space-y-3">
          <div className="relative flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                type="text"
                placeholder={t("quizSearchPlaceholderShort")}
                value={searchTopic}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchTopic(value);
                  setError(null);
                  setNotFoundTopic(null);
                  resetAttentionTimer();

                  setIsThinking(true);
                  if (thinkingTimeoutRef.current) clearTimeout(thinkingTimeoutRef.current);
                  thinkingTimeoutRef.current = setTimeout(() => setIsThinking(false), THINKING_IDLE_MS);

                  queueSuggestions(value);
                }}
                onFocus={() => {
                  setIsInputFocused(true);
                  resetAttentionTimer();
                }}
                onBlur={() => setIsInputFocused(false)}
                disabled={isLoading}
                className="pl-10 h-12"
              />

              {showDropdown && (
                <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-slate-900">
                  {isSearchingSuggestions && suggestions.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                      {t("quizSearchSuggestionsLoading")}
                    </p>
                  ) : (
                    <ul className="max-h-64 overflow-y-auto py-1">
                      {suggestions.map((suggestion) => (
                        <li key={suggestion.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selectSuggestion(suggestion)}
                            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-violet-50 dark:text-slate-200 dark:hover:bg-white/10"
                          >
                            <Search className="h-4 w-4 shrink-0 text-slate-400" />
                            <span className="truncate">{suggestion.topicDisplay}</span>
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
              disabled={isLoading || !searchTopic.trim()}
              // Icon-only square on phones (the label stays for screen
              // readers via sr-only); full "Search" label from sm up.
              className="h-12 w-12 shrink-0 px-0 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 sm:w-auto sm:px-6"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin sm:mr-2" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">{t("guestSearchSearching")}</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 sm:mr-2" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">{t("quizSearchSearchCta")}</span>
                </>
              )}
            </Button>
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-600 dark:bg-red-500/20 dark:border-red-500/40 dark:text-red-200"
            >
              {error}
            </motion.div>
          )}

          {/* Not-found state: topic has no catalog match */}
          {!error && notFoundTopic && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-center text-sm text-slate-700 dark:border-violet-800 dark:bg-violet-500/10 dark:text-slate-200"
            >
              <p>{t("topicNotFound", { topic: notFoundTopic })}</p>
              <Button type="button" size="sm" onClick={handleCreateWithAi}>
                {t("createWithAiCta")}
              </Button>
            </motion.div>
          )}
        </form>

        {/* One-tap starts for visitors with no topic in mind */}
        {popularTopics.length > 0 && (
          <ul className="flex w-full max-w-2xl flex-wrap gap-2 lg:justify-center" aria-label={t("quizSearchPopular")}>
            {popularTopics.map((topic) => (
              <li key={topic} className="min-w-0 max-w-full">
                <Link
                  href={`/quiz?topic=${encodeURIComponent(topic)}`}
                  className="card-lift block truncate rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
                >
                  {topic}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!isAuthenticated && (
          <p className="max-w-xl text-pretty text-center text-xs leading-4 text-slate-500 dark:text-white/60">
            {t("guestSearchInfo")}
          </p>
        )}
      </div>
    </motion.div>
  );
}
