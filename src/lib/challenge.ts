import { randomBytes } from "node:crypto";

import { Prisma } from "@/generated/prisma/client";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";
import { prisma } from "@/lib/db";
import { peintreChallengeQuestions, peintreChallengeTopic } from "@/lib/peintre/challenge";
import { PEINTRE_CHALLENGE_SLUG } from "@/lib/peintre/config";
import { findPeintreDeck } from "@/lib/peintre/decks";
import { formatPublicPlayerName } from "@/lib/playerName";
import { isChallengeableTopic, type ChallengeKind } from "@/lib/share";

/** Each play copies the questions, and guests are only told apart by a cookie. */
const MAX_PLAYS = 200;

/** Challenges listed to the person who created them. */
const MAX_OWN_CHALLENGES = 30;

/** Someone looking at a challenge: an account, else a guest cookie, else neither. */
export type Viewer = { userId: string | null; guestId: string | null };

export type Challenge = {
  id: string;
  creatorId: string | null;
  /** "Marcos S.", null when the account has no usable name. */
  creatorName: string | null;
  topic: string;
  /** Language of the topic and the questions. */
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

function toLocale(language: string): Locale {
  return isLocale(language) ? language : DEFAULT_LOCALE;
}

/** The link of a finished game, created the first time it's asked for. Null if it can't be shared. */
export async function getOrCreateChallenge(
  kind: ChallengeKind,
  gameId: string,
  userId: string
): Promise<string | null> {
  const source = kind === "peintre" ? { peintreGameId: gameId } : { gameId };
  const game = await (kind === "peintre" ? findSharablePeintreGame(gameId, userId) : findSharableQuiz(gameId, userId));
  if (!game) return null;
  if (game.challenge) return game.challenge.id;

  try {
    const { id } = await prisma.quizChallenge.create({
      data: { id: randomBytes(9).toString("base64url"), ...source },
    });
    return id;
  } catch (error) {
    // Two taps at once: the other one created it.
    if (!isUniqueConstraintError(error)) throw error;
    const existing = await prisma.quizChallenge.findFirstOrThrow({ where: source });
    return existing.id;
  }
}

async function findSharableQuiz(gameId: string, userId: string) {
  const game = await prisma.game.findFirst({
    where: { id: gameId, userId, gameType: "mcq", timeEnded: { not: null } },
    select: { topic: true, challenge: { select: { id: true } }, _count: { select: { questions: true } } },
  });
  return game && isChallengeableTopic(game.topic) && game._count.questions > 0 ? game : null;
}

async function findSharablePeintreGame(gameId: string, userId: string) {
  const game = await prisma.peintreGame.findFirst({
    where: { id: gameId, userId, status: "completed" },
    select: { deckKey: true, challenge: { select: { id: true } } },
  });
  return game && findPeintreDeck(game.deckKey) ? game : null;
}

export const CHALLENGE_SOURCE = {
  id: true,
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
  peintreGame: {
    select: { userId: true, deckKey: true, language: true, score: true, user: { select: { name: true } } },
  },
} satisfies Prisma.QuizChallengeSelect;

export async function toChallenge(
  { id, game, peintreGame }: Prisma.QuizChallengeGetPayload<{ select: typeof CHALLENGE_SOURCE }>,
  viewerLocale?: Locale
): Promise<Challenge | null> {
  if (peintreGame) {
    const deck = findPeintreDeck(peintreGame.deckKey);
    if (!deck) return null;
    const language = viewerLocale ?? toLocale(peintreGame.language);
    return {
      id,
      creatorId: peintreGame.userId,
      creatorName: formatPublicPlayerName(peintreGame.user.name),
      topic: await peintreChallengeTopic(deck, language),
      language,
      isTimed: false,
      correct: peintreGame.score,
      total: deck.questions.length,
    };
  }
  if (!game) return null;

  return {
    id,
    creatorId: game.userId,
    creatorName: formatPublicPlayerName(game.user?.name ?? null),
    topic: game.topic,
    language: toLocale(game.language),
    isTimed: game.isTimed,
    correct: game.questions.filter((question) => question.isCorrect).length,
    total: game.questions.length,
  };
}

/**
 * `viewerLocale` only matters for a painter game, whose questions exist in
 * every language. Leave it out for link previews: the apps that fetch them
 * have no language, so they get the creator's.
 */
export async function getChallenge(id: string, viewerLocale?: Locale): Promise<Challenge | null> {
  const challenge = await prisma.quizChallenge.findUnique({ where: { id }, select: CHALLENGE_SOURCE });
  return challenge && toChallenge(challenge, viewerLocale);
}

function ownedBy(userId: string): Prisma.QuizChallengeWhereInput {
  return { OR: [{ game: { userId } }, { peintreGame: { userId } }] };
}

export async function isChallengeOwner(id: string, userId: string): Promise<boolean> {
  const owned = await prisma.quizChallenge.findFirst({
    where: { id, ...ownedBy(userId) },
    select: { id: true },
  });
  return owned !== null;
}

/** Deleting it takes the page and the invites down; the games already played stay with their players. */
export async function deleteChallenge(id: string, userId: string): Promise<boolean> {
  if (!(await isChallengeOwner(id, userId))) return false;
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

/** The challenge its player made from a quiz, if any. */
export async function getChallengeIdMadeFrom(gameId: string): Promise<string | null> {
  const challenge = await prisma.quizChallenge.findUnique({ where: { gameId }, select: { id: true } });
  return challenge?.id ?? null;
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

const LISTED_PLAY = {
  gameId: true,
  guestName: true,
  game: { select: { ...PLAYED_GAME, user: { select: { name: true } } } },
} satisfies Prisma.QuizChallengePlaySelect;

/** Finished plays, best first. */
function toFinishedPlays(
  plays: Prisma.QuizChallengePlayGetPayload<{ select: typeof LISTED_PLAY }>[]
): FinishedPlay[] {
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
    .map(({ gameId, playerName, isGuest, correct }) => ({ gameId, playerName, isGuest, correct }));
}

/** Finished plays, best first. Only for the person who created the challenge. */
export async function listFinishedPlays(challengeId: string): Promise<FinishedPlay[]> {
  const plays = await prisma.quizChallengePlay.findMany({
    where: { challengeId },
    select: LISTED_PLAY,
    orderBy: { createdAt: "asc" },
    take: MAX_PLAYS,
  });
  return toFinishedPlays(plays);
}

export type OwnChallenge = Challenge & {
  plays: FinishedPlay[];
  /** Results that arrived since they last opened the challenge. */
  newCount: number;
};

/** The challenges someone created and who played them, latest news first. */
export async function listOwnChallenges(userId: string, locale: Locale): Promise<OwnChallenge[]> {
  const rows = await prisma.quizChallenge.findMany({
    where: ownedBy(userId),
    orderBy: { createdAt: "desc" },
    take: MAX_OWN_CHALLENGES,
    select: {
      ...CHALLENGE_SOURCE,
      createdAt: true,
      resultsSeenAt: true,
      plays: { select: { ...LISTED_PLAY, finishedAt: true }, orderBy: { createdAt: "asc" }, take: MAX_PLAYS },
    },
  });

  const challenges = await Promise.all(
    rows.map(async (row) => {
      const challenge = await toChallenge(row, locale);
      const finishedAt = row.plays.flatMap((play) => play.finishedAt?.getTime() ?? []);
      const seenAt = row.resultsSeenAt?.getTime() ?? 0;
      const newCount = finishedAt.filter((time) => time > seenAt).length;
      return {
        challenge: challenge && { ...challenge, plays: toFinishedPlays(row.plays), newCount },
        latest: Math.max(row.createdAt.getTime(), ...finishedAt),
      };
    })
  );
  return challenges.sort((a, b) => b.latest - a.latest).flatMap(({ challenge }) => challenge ?? []);
}

/** Call it with the time the results were read, once their creator has them on screen. */
export async function markResultsSeen(challengeId: string, seenAt: Date): Promise<void> {
  await prisma.quizChallenge.updateMany({ where: { id: challengeId }, data: { resultsSeenAt: seenAt } });
}

/** The quiz to play for a challenge. Null when what it was made from is gone. */
async function copyChallengeQuestions(
  { game, peintreGame }: Prisma.QuizChallengeGetPayload<{
    select: { game: { include: { questions: true } }; peintreGame: { select: { deckKey: true } } };
  }>,
  locale: Locale
): Promise<{
  game: Omit<Prisma.GameUncheckedCreateInput, "questions">;
  questions: Prisma.QuestionCreateManyGameInput[];
} | null> {
  if (peintreGame) {
    const deck = findPeintreDeck(peintreGame.deckKey);
    if (!deck) return null;
    return {
      game: {
        gameType: "mcq",
        topic: await peintreChallengeTopic(deck, locale),
        // Easy quizzes earn no Neurons, and neither does the painter game.
        difficulty: "easy",
        language: locale,
        categorySlug: PEINTRE_CHALLENGE_SLUG,
      },
      questions: await peintreChallengeQuestions(deck, locale),
    };
  }
  if (!game) return null;

  return {
    game: {
      gameType: game.gameType,
      topic: game.topic,
      difficulty: game.difficulty,
      language: game.language,
      isTimed: game.isTimed,
      timePerQuestionSec: game.timePerQuestionSec,
      categorySlug: game.categorySlug,
      // Not the Puzzle Mode image: that one is a Pro feature.
    },
    questions: game.questions.map(({ question, answer, options, questionType, explanation, country, imageUrl }) => ({
      question,
      answer,
      options,
      questionType,
      explanation,
      country,
      imageUrl,
    })),
  };
}

export type StartResult =
  | { gameId: string; created: boolean }
  | { error: "NOT_FOUND" | "OWN_CHALLENGE" | "CHALLENGE_FULL" };

/**
 * Gives the viewer their own game with the same questions, or the one they
 * already have. `locale` is the language a painter challenge is played in; a
 * quiz only exists in its own.
 */
export async function startChallengePlay(
  challengeId: string,
  viewer: Viewer,
  /** Ignored for an account, which has its own name. */
  guestName: string | null,
  locale: Locale
): Promise<StartResult> {
  const player = viewer.userId ?? viewer.guestId;
  if (!player) return { error: "NOT_FOUND" };

  const existing = await getOwnPlay(challengeId, viewer);
  if (existing) return { gameId: existing.gameId, created: false };

  const challenge = await prisma.quizChallenge.findUnique({
    where: { id: challengeId },
    select: {
      game: { include: { questions: { orderBy: { id: "asc" } } } },
      peintreGame: { select: { userId: true, deckKey: true } },
      _count: { select: { plays: true } },
    },
  });
  const creatorId = challenge?.peintreGame?.userId ?? challenge?.game?.userId ?? null;
  const copy = challenge && (await copyChallengeQuestions(challenge, locale));
  if (!copy) return { error: "NOT_FOUND" };
  if (creatorId !== null && creatorId === viewer.userId) return { error: "OWN_CHALLENGE" };
  if (challenge._count.plays >= MAX_PLAYS) return { error: "CHALLENGE_FULL" };

  try {
    const created = await prisma.game.create({
      data: {
        ...copy.game,
        userId: viewer.userId,
        guestId: viewer.userId ? null : viewer.guestId,
        questions: { createMany: { data: copy.questions } },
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
