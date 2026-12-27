import type { Locale } from "@/i18n/locales";
import { CHALLENGE_SOURCE, isChallengeOwner, toChallenge, type Challenge } from "@/lib/challenge";
import { canChat } from "@/lib/chat";
import { prisma } from "@/lib/db";
import { getAcceptedFriendIds } from "@/lib/friends";
import { lockUser } from "@/lib/userLock";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Per person, over all their challenges. Stopping a challenge deletes its invites, which then no longer count. */
export const CHALLENGE_INVITES_PER_DAY = 20;

/** An invite nobody answered stops showing after this long. */
const INVITE_VISIBLE_DAYS = 30;
const MAX_PENDING_INVITES = 20;

export type InvitableFriend = {
  userId: string;
  name: string;
  image: string | null;
  state: "invitable" | "invited" | "played";
};

const STATE_ORDER = { invitable: 0, invited: 1, played: 2 } as const;

/** The creator's friends and where each stands with the challenge: who can still be invited first, latest active first. */
export async function listInvitableFriends(challengeId: string, creatorId: string): Promise<InvitableFriend[]> {
  const friendIds = await getAcceptedFriendIds(creatorId);
  if (friendIds.length === 0) return [];

  const [friends, invites, plays] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: friendIds } },
      select: { id: true, name: true, image: true },
      orderBy: { lastSeenAt: { sort: "desc", nulls: "last" } },
    }),
    prisma.quizChallengeInvite.findMany({ where: { challengeId }, select: { userId: true } }),
    prisma.quizChallengePlay.findMany({
      // Not those who played signed out: they were told their account's name
      // wouldn't be shown for that game, even after signing up.
      where: { challengeId, game: { userId: { in: friendIds }, guestId: null, timeEnded: { not: null } } },
      select: { game: { select: { userId: true } } },
    }),
  ]);
  const invited = new Set(invites.map((invite) => invite.userId));
  const played = new Set(plays.map((play) => play.game.userId));

  return friends
    .map(({ id, name, image }): InvitableFriend => ({
      userId: id,
      name: name ?? "Anonymous",
      image,
      state: played.has(id) ? "played" : invited.has(id) ? "invited" : "invitable",
    }))
    .sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state]);
}

export type InviteOutcome = "created" | "already_invited" | "not_found" | "not_friends" | "rate_limited";

/** Only "created" calls for a notice (notifyChallengeInvite). */
export async function inviteFriend(challengeId: string, creatorId: string, friendId: string): Promise<InviteOutcome> {
  if (!(await isChallengeOwner(challengeId, creatorId))) return "not_found";
  if ((await canChat(creatorId, friendId)) !== "ok") return "not_friends";

  return prisma.$transaction(async (tx) => {
    // One at a time, so two taps make one invite and the daily limit holds.
    await lockUser(tx, creatorId);
    const existing = await tx.quizChallengeInvite.findUnique({
      where: { challengeId_userId: { challengeId, userId: friendId } },
      select: { userId: true },
    });
    if (existing) return "already_invited";

    const sentToday = await tx.quizChallengeInvite.count({
      where: { invitedById: creatorId, createdAt: { gt: new Date(Date.now() - DAY_MS) } },
    });
    if (sentToday >= CHALLENGE_INVITES_PER_DAY) return "rate_limited";

    await tx.quizChallengeInvite.create({ data: { challengeId, userId: friendId, invitedById: creatorId } });
    return "created";
  });
}

/** Invites still waiting for `userId`: recent, and for a challenge they haven't finished. */
function pendingFor(userId: string) {
  return {
    userId,
    createdAt: { gt: new Date(Date.now() - INVITE_VISIBLE_DAYS * DAY_MS) },
    challenge: { plays: { none: { game: { userId, timeEnded: { not: null } } } } },
  };
}

export type PendingInvite = {
  challenge: Challenge;
  invitedBy: { id: string; name: string | null; image: string | null };
  readAt: Date | null;
  createdAt: Date;
};

/** Newest first. */
export async function listPendingInvites(userId: string, locale: Locale): Promise<PendingInvite[]> {
  const rows = await prisma.quizChallengeInvite.findMany({
    where: pendingFor(userId),
    orderBy: { createdAt: "desc" },
    take: MAX_PENDING_INVITES,
    select: {
      readAt: true,
      createdAt: true,
      invitedBy: { select: { id: true, name: true, image: true } },
      challenge: { select: CHALLENGE_SOURCE },
    },
  });
  const invites = await Promise.all(
    rows.map(async (row) => ({ ...row, challenge: await toChallenge(row.challenge, locale) }))
  );
  return invites.flatMap(({ challenge, ...invite }) => (challenge ? [{ ...invite, challenge }] : []));
}

export async function countUnreadInvites(userId: string): Promise<number> {
  return prisma.quizChallengeInvite.count({ where: { ...pendingFor(userId), readAt: null } });
}

export async function markInvitesRead(userId: string): Promise<void> {
  await prisma.quizChallengeInvite.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
}
