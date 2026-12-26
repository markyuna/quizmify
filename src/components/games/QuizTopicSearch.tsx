"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";

/** Topic search on a picture, at the end of /games: leads to the quiz creation page. */
export default function QuizTopicSearch() {
  const t = useTranslations("GuestGames");
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const topic = query.trim();
    if (!topic) return;
    router.push(`/quiz?topic=${encodeURIComponent(topic)}`);
  }

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center sm:py-16">
      <Image
        src="/images/games/quiz-search-bg.webp"
        alt=""
        fill
        className="-z-10 object-cover opacity-30"
        sizes="(max-width: 1024px) 100vw, 1024px"
      />
      <div className="mx-auto max-w-md">
        <h2 className="text-balance text-2xl font-black text-white sm:text-3xl">{t("quizSearchTitle")}</h2>
        <p className="mt-2 text-pretty text-sm leading-6 text-slate-200 sm:text-base">{t("quizSearchSubtitle")}</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label={t("quizSearchTitle")}
              placeholder={t("quizSearchPlaceholder")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-xl bg-white py-3 pl-12 pr-4 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>
          {query.trim() && (
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-8 py-3 font-bold text-white transition hover:opacity-95"
            >
              {t("quizSearchCta")}
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
