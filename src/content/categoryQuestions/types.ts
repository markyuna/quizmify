import type { Locale } from "@/i18n/locales";

type SampleQuestionText = {
  question: string;
  options: [string, string, string, string];
  /** Shown with the answer: why it's right, or what people mix it up with. */
  why: string;
};

/** A reviewed question shown on a category page, with its answer. */
export type SampleQuestion = {
  /** Index of the right option, the same in every language. */
  answer: 0 | 1 | 2 | 3;
} & Record<Locale, SampleQuestionText>;
