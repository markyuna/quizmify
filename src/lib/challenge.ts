import { randomBytes } from "node:crypto";

import { Prisma } from "@/generated/prisma/client";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";
import { formatPublicPlayerName } from "@/lib/community";
import { prisma } from "@/lib/db";
import { isChallengeableTopic } from "@/lib/share";

/** Each play copies the questions, and guests are only told apart by a cookie. */
const MAX_PLAYS = 200;

/** Plays listed to the person who created the challenge. */
const MAX_LISTED_PLAYS = 50;

/** Someone looking at a challenge: an account, else a guest cookie, else neither. */
export type Viewer = { userId: string | null; guestId: string | null };

export type Challenge = {
  id: string;
  creatorId: string | null;
  /** "Marcos S.", null when the account has no usable name. */
  creatorName: string | null;
  topic: string;
  /** Language of the questions. */
  language: Locale;
  isTimed: boolean;
  /** What the creator scored. */
  correct: number;
  total: number;
};

export type ChallengePlay = { gameId: string; finished: boolean; correct: number };

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** The link of a finished quiz, created the first time it's asked for. Null if it can't be shared. */
export async function getOrCreateChallenge(gameId: string, userId: string): Promise<string | null> {
  const game = await prisma.game.findFirst({
    where: { id: gameId, userId, gameType: "mcq", timeEnded: { not: null } },
    select: { topic: true, challenge: { select: { id: true } }, _count: { select: { questions: true } } },
  });
  if (!game || !isChallengeableTopic(game.topic) || game._count.questions === 0) return null;
  if (game.challenge) return game.challenge.id;

  try {
    const { id } = await prisma.quizChallenge.create({
      data: { id: randomBytes(9).toString("base64url"), gameId },
    });
    return id;
  } catch (error) {
    // Two taps at once: the other one created it.
    if (!isUniqueConstraintError(error)) throw error;
    const existing = await prisma.quizChallenge.findUniqueOrThrow({ where: { gameId } });
    return existing.id;
  }
}

export async function getChallenge(id: string): Promise<Challenge | null> {
  const challenge = await prisma.quizChallenge.findUnique({
    where: { id },
    select: {
      game: {
        select: {
          userId: true,
          topic: true,
          language: true,
          isTimed: true,
          user: { select: { name: true } },
          questions: { select: { isCorrect: true } },
        },
      },
    },
  });
  if (!challenge) return null;

  const { game } = challenge;
  return {
    id,
    creatorId: game.userId,
    creatorName: formatPublicPlayerName(game.user?.name ?? null),
    topic: game.topic,
    language: isLocale(game.language) ? game.language : DEFAULT_LOCALE,
    isTimed: game.isTimed,
    correct: game.questions.filter((question) => question.isCorrect).length,
    total: game.questions.length,
  };
}

/** Deleting it takes the page down; the games already played stay with their players. */
export async function deleteChallenge(id: string, userId: string): Promise<boolean> {
  const owned = await prisma.quizChallenge.findFirst({ where: { id, game: { userId } }, select: { id: true } });
  if (!owned) return false;
  await prisma.quizChallenge.deleteMany({ where: { id } });
  return true;
}

const PLAYED_GAME = {
  userId: true,
  guestId: true,
  timeEnded: true,
  questions: { select: { userAnswer: true, isCorrect: true } },
} satisfies Prisma.GameSelect;

function summarizePlay(
  gameId: string,
  game: Prisma.GameGetPayload<{ select: typeof PLAYED_GAME }>
): ChallengePlay {
  return {
    gameId,
    // A guest's quiz is never submitted: it's over at its last answer.
    finished:
      game.timeEnded !== null ||
      (game.userId === null && game.questions.every((question) => question.userAnswer !== null)),
    correct: game.questions.filter((question) => question.isCorrect).length,
  };
}

export async function getOwnPlay(challengeId: string, viewer: Viewer): Promise<ChallengePlay | null> {
  if (!viewer.userId && !viewer.guestId) return null;

  const play = await prisma.quizChallengePlay.findFirst({
    where: {
      challengeId,
      game: viewer.userId ? { userId: viewer.userId } : { guestId: viewer.guestId, userId: null },
    },
    select: { gameId: true, game: { select: PLAYED_GAME } },
  });
  return play && summarizePlay(play.gameId, play.game);
}

/** The challenge a game was played for, if any. */
export async function getChallengeIdOfGame(gameId: string): Promise<string | null> {
  const play = await prisma.quizChallengePlay.findUnique({ where: { gameId }, select: { challengeId: true } });
  return play?.challengeId ?? null;
}

export type FinishedPlay = {
  gameId: string;
  playerName: string | null;
  /** The name, if any, was typed by the player and could be anyone's. */
  isGuest: boolean;
  correct: number;
};

/** Finished plays, best first. Only for the person who created the challenge. */
export async function listFinishedPlays(challengeId: string): Promise<FinishedPlay[]> {
  const plays = await prisma.quizChallengePlay.findMany({
    where: { challengeId },
    select: { gameId: true, guestName: true, game: { select: { ...PLAYED_GAME, user: { select: { name: true } } } } },
    orderBy: { createdAt: "asc" },
    take: MAX_PLAYS,
  });

  return plays
    .map(({ gameId, guestName, game }) => ({
      ...summarizePlay(gameId, game),
      // Someone who played without an account was told only the name they typed
      // would be shown, and that holds after they sign up.
      isGuest: game.guestId !== null,
      playerName: game.guestId ? guestName : formatPublicPlayerName(game.user?.name ?? null),
    }))
    .filter((play) => play.finished)
    .sort((a, b) => b.correct - a.correct)
    .slice(0, MAX_LISTED_PLAYS)
    .map(({ gameId, playerName, isGuest, correct }) => ({ gameId, playerName, isGuest, correct }));
}

export type StartResult =
  | { gameId: string; created: boolean }
  | { error: "NOT_FOUND" | "OWN_CHALLENGE" | "CHALLENGE_FULL" };

/**
 * Gives the viewer their own game with the same questions, or the one they
 * already have. `guestName` is ignored for an account, which has its own.
 */
export async function startChallengePlay(
  challengeId: string,
  viewer: Viewer,
  guestName: string | null = null
): Promise<StartResult> {
  const player = viewer.userId ?? viewer.guestId;
  if (!player) return { error: "NOT_FOUND" };

  const existing = await getOwnPlay(challengeId, viewer);
  if (existing) return { gameId: existing.gameId, created: false };

  const challenge = await prisma.quizChallenge.findUnique({
    where: { id: challengeId },
    select: { game: { include: { questions: { orderBy: { id: "asc" } } } }, _count: { select: { plays: true } } },
  });
  if (!challenge) return { error: "NOT_FOUND" };
  const { game } = challenge;
  if (game.userId === viewer.userId) return { error: "OWN_CHALLENGE" };
  if (challenge._count.plays >= MAX_PLAYS) return { error: "CHALLENGE_FULL" };

  try {
    const created = await prisma.game.create({
      data: {
        gameType: game.gameType,
        userId: viewer.userId,
        guestId: viewer.userId ? null : viewer.guestId,
        topic: game.topic,
        difficulty: game.difficulty,
        language: game.language,
        isTimed: game.isTimed,
        timePerQuestionSec: game.timePerQuestionSec,
        categorySlug: game.categorySlug,
        // Not the Puzzle Mode image: that one is a Pro feature.
        questions: {
          createMany: {
            data: game.questions.map(({ question, answer, options, questionType, explanation, country, imageUrl }) => ({
              question,
              answer,
              options,
              questionType,
              explanation,
              country,
              imageUrl,
            })),
          },
        },
        challengePlay: { create: { challengeId, player, guestName: viewer.userId ? null : guestName } },
      },
      select: { id: true },
    });
    return { gameId: created.id, created: true };
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;
    const play = await getOwnPlay(challengeId, viewer);
    if (!play) throw error;
    return { gameId: play.gameId, created: false };
  }
}
