import { useTranslations } from "next-intl";
import { Check, ChevronDown, Minus, PartyPopper, X } from "lucide-react";

import type { Question } from "@/generated/prisma/client";
import { TIMEOUT_ANSWER_SENTINEL } from "@/lib/timedMode";
import { cn } from "@/lib/utils";

export type ReviewedQuestion = Pick<
  Question,
  "id" | "question" | "answer" | "explanation" | "userAnswer" | "isCorrect"
>;

type QuestionsListProps = {
  questions: ReviewedQuestion[];
};

type NumberedQuestion = { question: ReviewedQuestion; number: number };

/**
 * The review of a finished quiz: the mistakes first, open, with the right
 * answer and the explanation; the correct answers folded below (open when
 * there was nothing else to show). Each question keeps the number it had in
 * the quiz.
 */
export default function QuestionsList({ questions }: QuestionsListProps) {
  const t = useTranslations("Statistics");

  if (questions.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t("noQuestionsAvailable")}</p>
    );
  }

  const numbered = questions.map((question, index) => ({ question, number: index + 1 }));
  const toReview = numbered.filter(({ question }) => question.isCorrect !== true);
  const correct = numbered.filter(({ question }) => question.isCorrect === true);

  return (
    <>
      {toReview.length > 0 ? (
        <>
          <h2 className="px-4 pt-4 text-lg font-bold text-slate-900 dark:text-white sm:px-5">
            {t("mistakesTitle", { count: toReview.length })}
          </h2>
          <QuestionRows items={toReview} />
        </>
      ) : (
        <h2 className="flex items-center gap-2 px-4 py-4 text-lg font-bold text-slate-900 dark:text-white sm:px-5">
          <PartyPopper className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
          {t("noMistakes")}
        </h2>
      )}

      {correct.length > 0 && (
        <details open={toReview.length === 0} className="group border-t border-slate-200 dark:border-white/10">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-emerald-700 transition-colors hover:bg-slate-50 dark:text-emerald-300 dark:hover:bg-white/5 sm:px-5 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t("correctTitle", { count: correct.length })}
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <QuestionRows items={correct} />
        </details>
      )}
    </>
  );
}

function QuestionRows({ items }: { items: NumberedQuestion[] }) {
  const t = useTranslations("Statistics");

  return (
    <ol className="divide-y divide-slate-200 dark:divide-white/10">
      {items.map(({ question: q, number }) => {
        const isCorrect = q.isCorrect === true;
        const isWrong = q.isCorrect === false;
        const explanation = q.explanation?.trim();
        const StatusIcon = isCorrect ? Check : isWrong ? X : Minus;

        return (
          <li key={q.id} className="flex gap-3 px-4 py-3.5 sm:px-5">
            <span
              className={cn(
                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                isCorrect
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : isWrong
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
              )}
            >
              <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">{t(isCorrect ? "correct" : isWrong ? "wrong" : "pending")}</span>
            </span>

            <div className="min-w-0 flex-1 text-sm leading-5 [overflow-wrap:anywhere]">
              <p className="font-semibold text-slate-900 dark:text-white">
                <span className="text-slate-500 dark:text-slate-400">{number}.</span> {q.question}
              </p>
              <dl className="mt-1.5 space-y-0.5">
                {!isCorrect && (
                  <div>
                    <dt className="inline text-slate-500 dark:text-slate-400">{t("yourAnswer")}: </dt>
                    <dd className={cn("inline font-medium", isWrong && "text-rose-700 dark:text-rose-400")}>
                      {q.userAnswer && q.userAnswer !== TIMEOUT_ANSWER_SENTINEL ? q.userAnswer : "-"}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="inline text-slate-500 dark:text-slate-400">{t("correctAnswer")}: </dt>
                  <dd className="inline font-medium text-emerald-700 dark:text-emerald-400">{q.answer}</dd>
                </div>
              </dl>
              {explanation && <p className="mt-1.5 text-slate-600 dark:text-slate-300">💡 {explanation}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
