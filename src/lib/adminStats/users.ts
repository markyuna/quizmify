import { getAdminUserIds } from "@/lib/adminIds";
import { prisma } from "@/lib/db";
import { isEffectivelyPro } from "@/lib/paywall";
import { GAME_ACTIVITY } from "./activity";

const WEEKS = 12;
const MAX_USERS = 200;

export const RETENTION_DAYS = [1, 7, 30] as const;

/** Below this many accounts old enough to judge, a percentage is noise. */
export const RETENTION_MIN_ACCOUNTS = 30;

export type AdminUserRow = {
  id: string;
  name: string | null;
  createdAt: Date;
  lastActiveAt: Date | null;
  games: number;
  /** "granted" is Pro without a Stripe payment: set by hand in the database. */
  plan: "paid" | "granted" | "temporary" | "free";
};

export type UserStats = {
  accounts: number;
  signups30d: number;
  active7d: number;
  active30d: number;
  /** Accounts that completed a Pro payment. */
  paid: number;
  /** Oldest first; `week` is its Monday, "YYYY-MM-DD". */
  weeks: Array<{ week: string; active: number; signups: number }>;
  /** Accounts created at least `day` days ago, and those active since then. */
  retention: Array<{ day: number; eligible: number; returned: number }>;
  users: AdminUserRow[];
};

type RawUser = Omit<AdminUserRow, "plan"> & {
  subscriptionStatus: string;
  premiumUntil: Date | null;
  hasPaid: boolean;
};

function planOf(user: RawUser): AdminUserRow["plan"] {
  if (!isEffectivelyPro(user)) return "free";
  if (user.subscriptionStatus !== "pro") return "temporary";
  return user.hasPaid ? "paid" : "granted";
}

/** Account figures without the admins' own accounts. */
export async function getUserStats(timeZone: string, maxUsers = MAX_USERS): Promise<UserStats> {
  const adminIds = getAdminUserIds();

  const [accounts, weeks] = await Promise.all([
    prisma.$queryRaw<RawUser[]>`
      SELECT u.id, u.name, u."createdAt", u."subscriptionStatus", u."premiumUntil",
        u."stripePaymentId" IS NOT NULL AS "hasPaid",
        COUNT(a."playedAt")::int AS games,
        -- GREATEST ignores nulls, so this is null only without any activity.
        GREATEST(u."lastSeenAt", u."lastQuizDate", MAX(a."playedAt")) AS "lastActiveAt"
      FROM "User" u
      LEFT JOIN (${GAME_ACTIVITY}) a ON a."userId" = u.id
      WHERE u.id <> ALL(${adminIds}::text[])
      GROUP BY u.id
      ORDER BY "lastActiveAt" DESC NULLS LAST, u."createdAt" DESC
    `,
    prisma.$queryRaw<UserStats["weeks"]>`
      WITH weeks AS (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE ${timeZone}) - ${WEEKS - 1} * interval '1 week',
          date_trunc('week', now() AT TIME ZONE ${timeZone}),
          interval '1 week'
        ) AS week
      ), played AS (
        SELECT date_trunc('week', "playedAt" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone}) AS week,
          COUNT(DISTINCT "userId")::int AS active
        FROM (${GAME_ACTIVITY}) a
        WHERE "userId" <> ALL(${adminIds}::text[])
        GROUP BY 1
      ), joined AS (
        SELECT date_trunc('week', "createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone}) AS week,
          COUNT(*)::int AS signups
        FROM "User" WHERE id <> ALL(${adminIds}::text[])
        GROUP BY 1
      )
      SELECT to_char(week, 'YYYY-MM-DD') AS week, COALESCE(active, 0) AS active, COALESCE(signups, 0) AS signups
      FROM weeks LEFT JOIN played USING (week) LEFT JOIN joined USING (week)
      ORDER BY week
    `,
  ]);

  const now = Date.now();
  const daysAgo = (days: number) => new Date(now - days * 86_400_000);
  const activeSince = (days: number) =>
    accounts.filter((user) => user.lastActiveAt && user.lastActiveAt >= daysAgo(days)).length;

  return {
    accounts: accounts.length,
    signups30d: accounts.filter((user) => user.createdAt >= daysAgo(30)).length,
    active7d: activeSince(7),
    active30d: activeSince(30),
    paid: accounts.filter((user) => user.hasPaid).length,
    weeks,
    retention: RETENTION_DAYS.map((day) => {
      const eligible = accounts.filter((user) => user.createdAt <= daysAgo(day));
      const returned = eligible.filter(
        (user) => user.lastActiveAt && user.lastActiveAt.getTime() - user.createdAt.getTime() >= day * 86_400_000
      );
      return { day, eligible: eligible.length, returned: returned.length };
    }),
    users: accounts.slice(0, maxUsers).map((user) => ({
      id: user.id,
      name: user.name,
      createdAt: user.createdAt,
      lastActiveAt: user.lastActiveAt,
      games: user.games,
      plan: planOf(user),
    })),
  };
}
