import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronDown, CircleCheck, Lightbulb, Play } from "lucide-react";

import SectionHeading from "@/components/home/SectionHeading";
import { Button } from "@/components/ui/button";
import type { SampleQuestion } from "@/content/categoryQuestions/types";
import type { Locale } from "@/i18n/locales";
import type { Category } from "@/lib/categories";

export const SAMPLE_QUESTIONS_ID = "questions";

type CategorySampleQuestionsProps = {
  category: Category;
  name: string;
  locale: Locale;
  questions: SampleQuestion[];
};

/**
 * Reviewed questions with their answers. Answers sit in native <details>:
 * closed so visitors can guess first, yet part of the HTML crawlers read.
 */
export default async function CategorySampleQuestions({
  category,
  name,
  locale,
  questions,
}: CategorySampleQuestionsProps) {
  const t = await getTranslations("CategoryQuestions");
  const headingId = `${SAMPLE_QUESTIONS_ID}-heading`;

  return (
    <section id={SAMPLE_QUESTIONS_ID} aria-labelledby={headingId} className="scroll-mt-24">
      <SectionHeading
        id={headingId}
        icon={Lightbulb}
        title={t("heading", { count: questions.length })}
        subtitle={t("subtitle")}
      />

      <ol className="grid items-start gap-3 lg:grid-cols-2">
        {questions.map((item, index) => {
          const { question, options, why } = item[locale];
          return (
            <li
              key={question}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-5"
            >
              <h3 className="text-pretty font-bold leading-6 text-slate-900 dark:text-white">
                {index + 1}. {question}
              </h3>
              <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm leading-6 text-slate-700 dark:text-slate-200 sm:grid-cols-2">
                {options.map((option, optionIndex) => (
                  <li key={option} className="flex gap-2">
                    <span className="font-semibold text-violet-700 dark:text-violet-300">
                      {"ABCD"[optionIndex]}.
                    </span>
                    {option}
                  </li>
                ))}
              </ul>
              <details className="group mt-3">
                <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1 rounded-lg text-sm font-semibold text-violet-700 outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-violet-300 [&::-webkit-details-marker]:hidden">
                  {t("showAnswer")}
                  <ChevronDown
                    className="h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <div className="mt-1 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-slate-700 dark:bg-emerald-500/10 dark:text-slate-200">
                  <p className="flex gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                    <CircleCheck className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {"ABCD"[item.answer]}. {options[item.answer]}
                  </p>
                  <p className="mt-1">{why}</p>
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      {category.countryScope && (
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{t("countryNote")}</p>
      )}

      <div className="mt-6 text-center">
        <Button asChild size="lg" className="h-auto min-h-11 max-w-full whitespace-normal py-2.5">
          <Link href={`/quiz?topic=${encodeURIComponent(name)}&category=${category.slug}`}>
            <Play className="h-4 w-4" aria-hidden="true" />
            {t("playCta", { name })}
          </Link>
        </Button>
      </div>
    </section>
  );
}
