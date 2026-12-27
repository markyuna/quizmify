import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { getFriendStates, type FriendState } from "@/lib/friends";
import { formatPublicPlayerName } from "@/lib/playerName";

export const LEADERBOARD_PAGE_SIZE = 20;

export type LeaderboardScope = "global" | "friends";

export type LeaderboardEntry = {
  /** Players with the same figure share it: 1, 2, 2, 4. */
  rank: number;
  userId: string;
  /** Full for the player and their friends, "Marina F." for everyone else, null when unusable. */
  name: string | null;
  image: string | null;
  /** Total XP, or correct answers on a topic's board. */
  value: number;
  /** Level, or quizzes played on a topic's board. */
  detail: number;
  friendState: FriendState | "none" | "self";
};

export type LeaderboardPage = {
  page: number;
  totalPages: number;
  entries: LeaderboardEntry[];
  /** The player's own place, wherever they are; null when they aren't ranked. */
  self: {
    entry: LeaderboardEntry;
    page: number;
    /** What separates them from the next place up; null at the top. */
    gap: number | null;
  } | null;
  hasFriends: boolean;
};

type RankedRow = {
  userId: string;
  name: string | null;
  image: string | null;
  value: number;
  detail: number;
  rank: number;
  page: number;
  totalPages: number;
  nextValue: number | null;
};

/**
 * One page of the ranking plus the player's own row. By total XP, or, on a
 * topic's board, by correct answers in it: XP isn't tracked per topic, and a
 * total that only grows rewards playing more, unlike an accuracy percentage.
 */
export async function getLeaderboardPage(params: {
  userId: string;
  scope: LeaderboardScope;
  topic: string | null;
  page: number;
}): Promise<LeaderboardPage> {
  const { userId, scope, topic } = params;
  const friendStates = await getFriendStates(userId);
  const friendIds = [...friendStates].filter(([, state]) => state === "friend").map(([id]) => id);

  const onlyFriends =
    scope === "friends" ? Prisma.sql`AND u.id IN (${Prisma.join([userId, ...friendIds])})` : Prisma.empty;
  const totals =
    topic === null
      ? Prisma.sql`
          SELECT u.id AS "userId", u.name, u.image, u.xp AS value, u.level AS detail
          FROM "User" u
          WHERE u.xp > 0 ${onlyFriends}`
      : Prisma.sql`
          SELECT u.id AS "userId", u.name, u.image, SUM(a."correctAnswers")::int AS value, COUNT(*)::int AS detail
          FROM "Attempt" a
          JOIN "Game" g ON g.id = a."gameId"
          JOIN "User" u ON u.id = a."userId"
          WHERE g.topic = ${topic} ${onlyFriends}
          GROUP BY u.id`;

  const rows = await prisma.$queryRaw<RankedRow[]>`
    WITH totals AS (${totals}),
    placed AS (
      SELECT *,
             RANK() OVER (ORDER BY value DESC)::int AS rank,
             ROW_NUMBER() OVER (ORDER BY value DESC, "userId")::int AS position,
             CEIL(COUNT(*) OVER () / ${LEADERBOARD_PAGE_SIZE}::numeric)::int AS "totalPages"
      FROM totals
    ),
    paged AS (
      SELECT *, CEIL(position / ${LEADERBOARD_PAGE_SIZE}::numeric)::int AS page FROM placed
    )
    SELECT p."userId", p.name, p.image, p.value, p.detail, p.rank, p.page, p."totalPages",
           CASE WHEN p."userId" = ${userId}
             THEN (SELECT MIN(t.value) FROM totals t WHERE t.value > p.value)
           END AS "nextValue"
    FROM paged p
    WHERE p."userId" = ${userId} OR p.page = LEAST(${params.page}::int, p."totalPages")
    ORDER BY p.position
  `;

  const totalPages = rows[0]?.totalPages ?? 1;
  const page = Math.min(params.page, totalPages);
  const toEntry = (row: RankedRow): LeaderboardEntry => {
    const friendState = row.userId === userId ? "self" : (friendStates.get(row.userId) ?? "none");
    const showFullName = friendState === "self" || friendState === "friend";
    return {
      rank: row.rank,
      userId: row.userId,
      name: showFullName ? row.name : formatPublicPlayerName(row.name),
      image: row.image,
      value: row.value,
      detail: row.detail,
      friendState,
    };
  };
  const own = rows.find((row) => row.userId === userId);

  return {
    page,
    totalPages,
    entries: rows.filter((row) => row.page === page).map(toEntry),
    self: own
      ? { entry: toEntry(own), page: own.page, gap: own.nextValue === null ? null : own.nextValue - own.value }
      : null,
    hasFriends: friendIds.length > 0,
  };
}

/** Topics with at least one finished quiz, most players first, for the ranking's filter. */
export async function getLeaderboardTopics(limit = 20): Promise<string[]> {
  const rows = await prisma.$queryRaw<Array<{ topic: string }>>`
    SELECT g.topic AS topic
    FROM "Attempt" a
    JOIN "Game" g ON g.id = a."gameId"
    JOIN "User" u ON u.id = a."userId"
    WHERE g.topic NOT IN ('', 'Practice Mistakes')
    GROUP BY g.topic
    ORDER BY COUNT(DISTINCT a."userId") DESC, g.topic
    LIMIT ${limit}
  `;

  return rows.map((row) => row.topic);
}

/** Lean helper for dashboard teasers that only need the rank, not a full page. */
export async function getUserGlobalRank(userId: string): Promise<number | null> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { xp: true } });
  if (!user || user.xp <= 0) return null;

  const higherCount = await prisma.user.count({ where: { xp: { gt: user.xp } } });
  return higherCount + 1;
}
