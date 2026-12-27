"use client";

import * as React from "react";

import {
  getAnswerPoints,
  getPartyTotals,
  isSameAnswer,
  PARTY_CORRECT_REVEAL_MS,
  type PartyAnswer,
} from "@/lib/partyMode";
import { loadPartyProgress, savePartyProgress } from "@/lib/partyProgress";

type PartyQuestion = { id: string; answer: string };

/** "waiting": the next question is still being prepared, see `needsMore`. */
export type PartyPhase = "countdown" | "question" | "reveal" | "waiting" | "finished";

type UsePartyGameArgs<Q extends PartyQuestion> = {
  gameId: string;
  /** What is loaded so far; the caller adds to it when `needsMore`. */
  questions: Q[];
  /** Length of the whole quiz, second batch included. */
  plannedTotal: number;
  timeLimitMs: number;
  onAnswer: (answer: PartyAnswer) => void;
  onFinish: (answers: PartyAnswer[]) => void;
};

/** A second tap on the answer must not press "next", which appears under it. */
const DOUBLE_TAP_MS = 350;

/** Rules and pace of a party mode game. The answers given are its only state besides the phase. */
export function usePartyGame<Q extends PartyQuestion>({
  gameId,
  questions,
  plannedTotal,
  timeLimitMs,
  onAnswer,
  onFinish,
}: UsePartyGameArgs<Q>) {
  const [answers, setAnswers] = React.useState<PartyAnswer[]>([]);
  const [phase, setPhase] = React.useState<PartyPhase>("countdown");
  const [startedAt, setStartedAt] = React.useState<number | null>(null);
  const answeredId = React.useRef<string | null>(null);
  const answeredAt = React.useRef(0);
  const hasFinished = React.useRef(false);

  // Answered ones first: after a reload the server may list them differently.
  const ordered = React.useMemo(() => {
    const byId = new Map(questions.map((question) => [question.id, question]));
    const answered = answers.map((answer) => byId.get(answer.questionId)).filter((q) => q !== undefined);
    const answeredIds = new Set(answers.map((answer) => answer.questionId));
    return [...answered, ...questions.filter((question) => !answeredIds.has(question.id))];
  }, [questions, answers]);

  const totalQuestions = Math.max(plannedTotal, questions.length);
  const isRevealed = phase === "reveal" || phase === "waiting";
  const questionIndex = isRevealed ? answers.length - 1 : answers.length;
  const needsMore = answers.length === questions.length && answers.length < plannedTotal;

  const startQuestion = () => {
    setStartedAt(Date.now());
    setPhase("question");
  };

  const finish = (finalAnswers: PartyAnswer[] = answers) => {
    if (hasFinished.current) return;
    hasFinished.current = true;
    setPhase("finished");
    onFinish(finalAnswers);
  };

  const advance = () => {
    if (answers.length >= totalQuestions) finish();
    else if (answers.length < questions.length) startQuestion();
    else setPhase("waiting");
  };

  const next = () => {
    if (Date.now() - answeredAt.current >= DOUBLE_TAP_MS) advance();
  };

  const answer = (selectedAnswer: string | null) => {
    const question = ordered[answers.length];
    if (phase !== "question" || !question || startedAt === null || answeredId.current === question.id) return;
    answeredId.current = question.id;
    answeredAt.current = Date.now();

    const responseTimeMs = Math.max(0, Math.min(timeLimitMs, answeredAt.current - startedAt));
    const isCorrect = selectedAnswer !== null && isSameAnswer(selectedAnswer, question.answer);
    const record: PartyAnswer = {
      questionId: question.id,
      selectedAnswer,
      isCorrect,
      responseTimeMs,
      points: isCorrect ? getAnswerPoints(responseTimeMs, timeLimitMs, getPartyTotals(answers).streak) : 0,
    };
    const nextAnswers = [...answers, record];
    setAnswers(nextAnswers);
    setPhase("reveal");
    savePartyProgress(gameId, nextAnswers);
    onAnswer(record);
  };

  // What the timers below call, so that they aren't restarted by a render.
  const latest = React.useRef({ advance, answer, finish });
  React.useEffect(() => {
    latest.current = { advance, answer, finish };
  });

  // After a reload: go on from the answers already given.
  React.useEffect(() => {
    const saved = loadPartyProgress(gameId).filter(({ questionId }) => questions.some(({ id }) => id === questionId));
    if (saved.length === 0) return;
    setAnswers(saved);
    if (saved.length >= totalQuestions) latest.current.finish(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on mount
  }, []);

  React.useEffect(() => {
    if (phase !== "question" || startedAt === null) return;
    const timeout = setTimeout(() => latest.current.answer(null), startedAt + timeLimitMs - Date.now());
    return () => clearTimeout(timeout);
  }, [phase, startedAt, timeLimitMs]);

  const lastAnswer = answers.at(-1) ?? null;
  const advancesAlone = phase === "reveal" && lastAnswer?.isCorrect === true;
  React.useEffect(() => {
    if (!advancesAlone) return;
    const timeout = setTimeout(() => latest.current.advance(), PARTY_CORRECT_REVEAL_MS);
    return () => clearTimeout(timeout);
  }, [advancesAlone]);

  React.useEffect(() => {
    if (phase === "waiting" && !needsMore) latest.current.advance();
  }, [phase, needsMore]);

  return {
    phase,
    answers,
    lastAnswer,
    questions: ordered,
    question: ordered[questionIndex] as Q | undefined,
    questionIndex,
    totalQuestions,
    startedAt,
    isRevealed,
    needsMore,
    advancesAlone,
    /** The countdown is over. */
    start: advance,
    answer,
    next,
    finish: () => finish(),
  };
}
