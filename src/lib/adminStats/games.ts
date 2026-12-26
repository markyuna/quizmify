import { Prisma } from "@/generated/prisma/client";
import { getAdminUserIds } from "@/lib/adminIds";
import { prisma } from "@/lib/db";
import { GAME_ACTIVITY, GAME_KINDS, type GameKind } from "./activity";
import { rangeStartSql, type AdminRange } from "./range";

export type GameStats = {
  kind: GameKind;
  started: number;
  /** Null when unfinished games of this kind aren't recorded. */
  finished: number | null;
  players: number;
  lastPlayedAt: Date | null;
};

/** Every kind of game, most played first; the ones nobody played included. */
export async function getGameStats(params: {
  range: AdminRange;
  timeZone: string;
  includeAdmins: boolean;
}): Promise<GameStats[]> {
  const notAdmin = params.includeAdmins
    ? Prisma.sql`TRUE`
    : Prisma.sql`("userId" IS NULL OR "userId" <> ALL(${getAdminUserIds()}::text[]))`;

  const rows = await prisma.$queryRaw<GameStats[]>`
    SELECT kind, COUNT(*)::int AS started,
      CASE WHEN COUNT(finished) > 0 THEN (COUNT(*) FILTER (WHERE finished))::int END AS finished,
      COUNT(DISTINCT player)::int AS players,
      MAX("playedAt") AS "lastPlayedAt"
    FROM (${GAME_ACTIVITY}) activity
    WHERE "playedAt" >= ${rangeStartSql(params.range, params.timeZone)} AND ${notAdmin}
    GROUP BY kind
  `;

  const byKind = new Map(rows.map((row) => [row.kind, row]));
  return GAME_KINDS.map(
    (kind) => byKind.get(kind) ?? { kind, started: 0, finished: null, players: 0, lastPlayedAt: null }
  ).sort((a, b) => b.started - a.started);
}
