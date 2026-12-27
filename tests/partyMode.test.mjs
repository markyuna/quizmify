import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getAnswerPoints,
  getPartyTotals,
  getStreakMultiplier,
  isSameAnswer,
  parsePartyProgress,
} from "../src/lib/partyMode.ts";

const answer = (questionId, points) => ({
  questionId,
  selectedAnswer: points > 0 ? "right" : null,
  isCorrect: points > 0,
  responseTimeMs: 1000,
  points,
});

test("points go from half for the slowest answer to full for the fastest", () => {
  assert.equal(getAnswerPoints(0, 15_000, 0), 1000);
  assert.equal(getAnswerPoints(7_500, 15_000, 0), 750);
  assert.equal(getAnswerPoints(15_000, 15_000, 0), 500);
  // A clock that ran a little over must not take points away.
  assert.equal(getAnswerPoints(15_200, 15_000, 0), 500);
});

test("a streak raises the points up to a limit", () => {
  assert.equal(getAnswerPoints(0, 15_000, 3), 1300);
  assert.equal(getStreakMultiplier(9), getStreakMultiplier(40));
});

test("totals follow the answers, and a mistake ends the streak", () => {
  const answers = [answer("a", 900), answer("b", 800), answer("c", 0), answer("d", 700)];
  assert.deepEqual(getPartyTotals(answers), { score: 2400, correct: 3, streak: 1, bestStreak: 2 });
  assert.deepEqual(getPartyTotals([]), { score: 0, correct: 0, streak: 0, bestStreak: 0 });
});

test("answers are compared like the server does", () => {
  assert.ok(isSameAnswer(" Paris", "paris"));
  assert.ok(!isSameAnswer("Paris", "Lyon"));
});

test("saved progress is only used for its own game, and only if it is intact", () => {
  const answers = [answer("a", 900), answer("b", 0)];
  const saved = JSON.stringify({ gameId: "g1", answers });
  assert.deepEqual(parsePartyProgress(saved, "g1"), answers);
  assert.deepEqual(parsePartyProgress(saved, "g2"), []);
  assert.deepEqual(parsePartyProgress(null, "g1"), []);
  assert.deepEqual(parsePartyProgress("{oops", "g1"), []);
  assert.deepEqual(parsePartyProgress("null", "g1"), []);
  assert.deepEqual(parsePartyProgress(JSON.stringify({ gameId: "g1", answers: [{ questionId: 1 }] }), "g1"), []);
});
