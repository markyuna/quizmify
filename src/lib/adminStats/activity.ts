import { Prisma } from "@/generated/prisma/client";

/**
 * Every kind of game the app records. The keys shared with ALL_GAMES use the
 * same spelling; the rest are quizzes in their different forms.
 */
export const GAME_KINDS = [
  "quiz",
  "guest-quiz",
  "mistakes",
  "daily-challenge",
  "word-of-day",
  "photo-of-day",
  "math-target",
  "morpion",
  "akinator",
  "qui-est-le-peintre",
  "crucigrama",
  "puzzle-du-jour",
] as const;
export type GameKind = (typeof GAME_KINDS)[number];

/**
 * One row per game played, across every game table:
 * - "userId": the account, null for a guest who never signed up.
 * - player: who to count as one person (the account, else the guest id).
 * - finished: null for the games only saved once finished, where "started
 *   but not finished" can't be known.
 *
 * A quiz played before signing up stays "guest-quiz" after it's claimed. It
 * has no end marker of its own: it's over when no question is unanswered.
 *
 * Accounts deleted by hand leave their games behind (no native foreign
 * keys), so a userId may not exist in "User". Scans whole tables: fine for
 * an admin page while they're small.
 */
export const GAME_ACTIVITY = Prisma.sql`
  SELECT
    CASE
      WHEN g."guestId" IS NOT NULL THEN 'guest-quiz'
      -- Internal topic of the /quiz/mistakes review mode.
      WHEN g.topic = 'Practice Mistakes' THEN 'mistakes'
      ELSE 'quiz'
    END AS kind,
    g."userId", COALESCE(g."guestId", g."userId") AS player, g."timeStarted" AS "playedAt",
    CASE
      WHEN g."guestId" IS NOT NULL THEN NOT EXISTS (
        SELECT 1 FROM "Question" q WHERE q."gameId" = g.id AND q."userAnswer" IS NULL
      )
      ELSE EXISTS (SELECT 1 FROM "Attempt" a WHERE a."gameId" = g.id)
    END AS finished
  FROM "Game" g
  WHERE g."guestId" IS NOT NULL OR g."userId" IS NOT NULL
  UNION ALL
  SELECT 'daily-challenge', "userId", "userId", "createdAt", NULL FROM "DailyChallengeAttempt"
  UNION ALL
  SELECT replace(ga."gameKey"::text, '_', '-'), u.id, COALESCE(u.id, ga."guestId"), ga."createdAt", NULL
  FROM "GuestAttempt" ga
  LEFT JOIN "UserDailyAttempt" uda ON uda."guestAttemptId" = ga.id
  CROSS JOIN LATERAL (SELECT COALESCE(uda."userId", ga."claimedByUserId") AS id) u
  UNION ALL
  SELECT 'morpion', "userId", "userId", "createdAt", status <> 'in_progress' FROM "MorpionGame"
  UNION ALL
  SELECT 'akinator', "userId", "userId", "createdAt", status <> 'in_progress' FROM "AkinatorGame"
  UNION ALL
  SELECT 'qui-est-le-peintre', "userId", "userId", "createdAt", status <> 'in_progress' FROM "PeintreGame"
  UNION ALL
  SELECT 'crucigrama', "userId", "userId", "createdAt", status <> 'in_progress' FROM "CrucigramaGame"
  UNION ALL
  SELECT 'puzzle-du-jour', "userId", "userId", "createdAt", status <> 'in_progress' FROM "PuzzleDuJourGame"
`;
