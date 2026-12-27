/** Rules of party mode. No imports, so the tests can load it. */

/** Per question, when the quiz isn't "against the clock" (which sets its own). */
export const PARTY_SECONDS_PER_QUESTION = 15;

/** How long a right answer stays up before the next question. A wrong one waits for the player. */
export const PARTY_CORRECT_REVEAL_MS = 2600;

const BASE_POINTS = 500;
const MAX_TIME_BONUS = 500;
const STREAK_BONUS_STEP = 0.1;
const STREAK_BONUS_CAP = 9;

export type PartyAnswer = {
  questionId: string;
  /** null when the time ran out. */
  selectedAnswer: string | null;
  isCorrect: boolean;
  responseTimeMs: number;
  points: number;
};

/** Same comparison as /api/checkAnswer and /api/quiz/submit. */
export function isSameAnswer(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** What the next right answer is multiplied by, after `streak` right answers in a row. */
export function getStreakMultiplier(streak: number): number {
  return 1 + Math.min(streak, STREAK_BONUS_CAP) * STREAK_BONUS_STEP;
}

/** Points of a right answer: half for being right, up to as much again for being fast. */
export function getAnswerPoints(responseTimeMs: number, timeLimitMs: number, streakBefore: number): number {
  const timeLeft = Math.max(0, Math.min(1, 1 - responseTimeMs / timeLimitMs));
  return Math.round((BASE_POINTS + Math.round(MAX_TIME_BONUS * timeLeft)) * getStreakMultiplier(streakBefore));
}

export function getPartyTotals(answers: PartyAnswer[]) {
  let score = 0;
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  for (const answer of answers) {
    score += answer.points;
    correct += answer.isCorrect ? 1 : 0;
    streak = answer.isCorrect ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  }
  return { score, correct, streak, bestStreak };
}

function isPartyAnswer(value: unknown): value is PartyAnswer {
  if (typeof value !== "object" || value === null) return false;
  const answer = value as Record<string, unknown>;
  return (
    typeof answer.questionId === "string" &&
    (answer.selectedAnswer === null || typeof answer.selectedAnswer === "string") &&
    typeof answer.isCorrect === "boolean" &&
    Number.isFinite(answer.responseTimeMs) &&
    Number.isFinite(answer.points)
  );
}

/** The answers saved for this game (see partyProgress.ts); none if the text is anything else. */
export function parsePartyProgress(raw: string | null, gameId: string): PartyAnswer[] {
  if (!raw) return [];
  try {
    const saved = JSON.parse(raw) as { gameId?: unknown; answers?: unknown } | null;
    if (saved?.gameId !== gameId || !Array.isArray(saved.answers)) return [];
    return saved.answers.every(isPartyAnswer) ? saved.answers : [];
  } catch {
    return [];
  }
}
