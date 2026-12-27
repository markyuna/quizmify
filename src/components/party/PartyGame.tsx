"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { differenceInSeconds } from "date-fns";
import { useTranslations } from "next-intl";

import type { Game, Question } from "@/generated/prisma/client";
import PartyCountdown from "@/components/party/PartyCountdown";
import PartyFeedback from "@/components/party/PartyFeedback";
import PartyHeader from "@/components/party/PartyHeader";
import PartyOptions from "@/components/party/PartyOptions";
import PartyResult from "@/components/party/PartyResult";
import PartyTimer from "@/components/party/PartyTimer";
import type { QuizSubmitResult } from "@/components/results/QuizRewards";
import { buttonVariants } from "@/components/ui/button";
import { usePartyGame } from "@/hooks/usePartyGame";
import { confettiCorrectAnswer, confettiQuizComplete } from "@/lib/confettiBurst";
import { markQuizFinished } from "@/lib/finishedQuizMarker";
import { getPartyTotals, PARTY_SECONDS_PER_QUESTION, type PartyAnswer } from "@/lib/partyMode";
import { clearPartyProgress } from "@/lib/partyProgress";
import { playPartySound } from "@/lib/partySounds";
import { TIMEOUT_ANSWER_SENTINEL } from "@/lib/timedMode";
import { cn } from "@/lib/utils";

export type PartyQuestion = Pick<Question, "id" | "question" | "answer" | "options" | "explanation" | "imageUrl">;

type PartyGameProps = {
  game: Game & { questions: PartyQuestion[] };
  /** Set when this is someone's go at a friend's challenge. */
  challengeId: string | null;
  /** <RelatedTopics>, rendered on the server and shown under the result. */
  relatedTopics?: React.ReactNode;
};

/** Without an answer by then, say so and offer to try again. */
const REQUEST_TIMEOUT_MS = 20_000;
const LONG_QUESTION_CHARS = 110;

/** Party mode: one player against the clock, with points, streaks and sounds. */
export default function PartyGame({ game, challengeId, relatedTopics }: PartyGameProps) {
  const t = useTranslations("MCQ");
  const [loadedQuestions, setLoadedQuestions] = React.useState(game.questions);
  const [seconds, setSeconds] = React.useState(0);
  const topRef = React.useRef<HTMLDivElement>(null);
  const questionRef = React.useRef<HTMLHeadingElement>(null);
  // One per answer sent, resolving to whether the server saved it.
  const sentAnswers = React.useRef(new Map<string, Promise<boolean>>());
  const secondsPerQuestion = game.timePerQuestionSec ?? PARTY_SECONDS_PER_QUESTION;
  const timeLimitMs = secondsPerQuestion * 1000;

  // Statistics and "practise your mistakes" read the answers saved here; the
  // game itself doesn't wait for it, see `save` for the ones that failed.
  const sendAnswer = (answer: PartyAnswer) => {
    const sent = axios
      .post(
        "/api/checkAnswer",
        { questionId: answer.questionId, userAnswer: answer.selectedAnswer ?? TIMEOUT_ANSWER_SENTINEL },
        { timeout: REQUEST_TIMEOUT_MS }
      )
      .then(
        () => true,
        () => false
      );
    sentAnswers.current.set(answer.questionId, sent);
    return sent;
  };

  const { mutate: loadMore, isError: loadMoreFailed } = useMutation({
    mutationFn: async () => {
      // Their difficulty depends on every answer so far.
      await Promise.all(sentAnswers.current.values());
      const response = await axios.post<{ questions: PartyQuestion[] }>(`/api/game/${game.id}/next-batch`);
      return response.data.questions;
    },
    onSuccess: (added) => setLoadedQuestions((previous) => [...previous, ...added]),
    onError: (error) => {
      // They exist, but their answer never got here: the page brings them.
      if (axios.isAxiosError(error) && error.response?.status === 409) window.location.reload();
    },
  });

  const {
    mutate: save,
    data: result,
    isError: saveFailed,
  } = useMutation({
    mutationFn: async (answers: PartyAnswer[]) => {
      await Promise.all(
        answers.map(async (answer) => (await sentAnswers.current.get(answer.questionId)) || sendAnswer(answer))
      );
      const response = await axios.post<QuizSubmitResult>(
        "/api/quiz/submit",
        {
          gameId: game.id,
          timeSpent: differenceInSeconds(new Date(), new Date(game.timeStarted)),
          answers: answers.map(({ questionId, selectedAnswer, responseTimeMs }) => ({
            questionId,
            selectedAnswer: selectedAnswer ?? TIMEOUT_ANSWER_SENTINEL,
            responseTimeMs,
          })),
        },
        { timeout: REQUEST_TIMEOUT_MS }
      );
      return response.data;
    },
    onSuccess: () => {
      markQuizFinished(game.id);
      clearPartyProgress();
    },
  });

  const party = usePartyGame({
    gameId: game.id,
    questions: loadedQuestions,
    plannedTotal: game.plannedQuestionCount ?? game.questions.length,
    timeLimitMs,
    onAnswer: (answer) => {
      void sendAnswer(answer);
      playPartySound(answer.isCorrect ? "correct" : "wrong");
      if (answer.isCorrect) confettiCorrectAnswer();
    },
    onFinish: (answers) => {
      setSeconds(differenceInSeconds(new Date(), new Date(game.timeStarted)));
      save(answers);
      playPartySound("finish");
      if (getPartyTotals(answers).correct * 2 >= answers.length) confettiQuizComplete();
    },
  });
  const { phase, question, questionIndex, answers, lastAnswer, needsMore, isRevealed } = party;
  const totals = getPartyTotals(answers);

  React.useEffect(() => {
    if (needsMore) loadMore();
  }, [needsMore, loadMore]);

  // A new question and the result start from their top, wherever the previous
  // screen was left. PartyFeedback brings itself into view.
  React.useEffect(() => {
    const top = topRef.current;
    if (!top || (phase !== "question" && phase !== "finished")) return;
    (phase === "question" ? questionRef.current : top)?.focus({ preventScroll: true });
    if (top.getBoundingClientRect().top >= parseFloat(getComputedStyle(top).scrollMarginTop)) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    top.scrollIntoView({ behavior, block: "start" });
  }, [phase, questionIndex]);

  if (game.questions.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-center">
        <div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{t("noQuestionsFound")}</p>
          <Link href="/quiz" className={cn(buttonVariants(), "mt-4")}>
            {t("backToQuiz")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={topRef}
      tabIndex={-1}
      className="mx-auto -mt-3 w-full max-w-2xl scroll-mt-20 focus:outline-none sm:mt-0 sm:scroll-mt-24"
    >
      {phase === "finished" ? (
        <PartyResult
          game={game}
          questions={party.questions}
          answers={answers}
          seconds={seconds}
          result={result ?? null}
          saveFailed={saveFailed}
          onRetrySave={() => save(answers)}
          challengeId={challengeId}
          relatedTopics={relatedTopics}
        />
      ) : (
        // data-hide-chat-bubble: see globals.css.
        <div data-hide-chat-bubble className="flex flex-col gap-2.5 sm:gap-4">
          <PartyHeader
            topic={game.topic}
            hideTopicOnPhones={phase !== "countdown"}
            questionIndex={questionIndex}
            totalQuestions={party.totalQuestions}
            score={totals.score}
            streak={totals.streak}
            results={answers.map((answer) => answer.isCorrect)}
          />

          {phase === "countdown" ? (
            <PartyCountdown
              secondsPerQuestion={secondsPerQuestion}
              isResuming={answers.length > 0}
              onDone={party.start}
            />
          ) : (
            question && (
              <>
                {/* No clock yet when a reloaded game goes straight to waiting for its next questions. */}
                {party.startedAt !== null && (
                  <PartyTimer
                    key={`timer-${question.id}`}
                    startedAt={party.startedAt}
                    limitMs={timeLimitMs}
                    responseTimeMs={isRevealed && lastAnswer ? lastAnswer.responseTimeMs : null}
                  />
                )}

                <div
                  key={`question-${question.id}`}
                  className="animate-result-in flex min-h-20 flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-slate-200/80 bg-white/80 px-4 py-3 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:min-h-28 sm:px-6"
                >
                  {question.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- shown at its own proportions
                    <img src={question.imageUrl} alt="" className="max-h-40 max-w-full rounded-xl sm:max-h-64" />
                  )}
                  <h1
                    ref={questionRef}
                    tabIndex={-1}
                    className={cn(
                      "text-balance font-bold leading-snug text-slate-900 [overflow-wrap:anywhere] focus:outline-none dark:text-white sm:text-2xl",
                      question.question.length > LONG_QUESTION_CHARS ? "text-base" : "text-lg"
                    )}
                  >
                    {question.question}
                  </h1>
                </div>

                <PartyOptions
                  key={`options-${question.id}`}
                  options={question.options}
                  correctAnswer={question.answer}
                  selectedAnswer={isRevealed ? (lastAnswer?.selectedAnswer ?? null) : null}
                  isRevealed={isRevealed}
                  onSelect={party.answer}
                />

                {isRevealed && lastAnswer && (
                  <PartyFeedback
                    key={`feedback-${question.id}`}
                    answer={lastAnswer}
                    streak={totals.streak}
                    correctAnswer={question.answer}
                    explanation={question.explanation?.trim() || null}
                    isLastQuestion={answers.length >= party.totalQuestions}
                    advancesAlone={party.advancesAlone}
                    waiting={phase === "waiting" ? (loadMoreFailed ? "failed" : "loading") : null}
                    onNext={party.next}
                    onRetry={() => loadMore()}
                    onFinishHere={party.finish}
                  />
                )}
              </>
            )
          )}
        </div>
      )}
    </div>
  );
}
