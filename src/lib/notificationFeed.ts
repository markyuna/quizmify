import type { InAppNotificationType } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/locales";
import { countUnreadInvites, listPendingInvites, markInvitesRead } from "@/lib/challengeInvites";
import { prisma } from "@/lib/db";

/**
 * What the bell shows: InAppNotification rows (written by
 * src/lib/inAppNotifications.ts and src/lib/proOffers.ts) and the challenges
 * the player's friends invited them to. Those come straight from their own
 * table: InAppNotification holds one row per sender and type, and a friend
 * can send several challenges.
 */

const MAX_ITEMS = 20;

export type NotificationListItem = {
  id: string;
  type: InAppNotificationType | "challenge_invite";
  actorId: string;
  actorName: string;
  actorImage: string | null;
  friendshipId: string | null;
  /** Only for challenge_invite. */
  challenge: { id: string; topic: string } | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationsPage = {
  notifications: NotificationListItem[];
  // Server clock at query time -- same "don't trust the client's clock"
  // reasoning as FriendsOverview.serverNow in src/lib/friends.ts.
  serverNow: string;
};

/** Latest 20 notifications for `userId`, newest first, with the actor's current name/image. */
export async function listNotifications(userId: string, locale: Locale): Promise<NotificationsPage> {
  const now = new Date();
  const [rows, invites] = await Promise.all([
    prisma.inAppNotification.findMany({
      // dismissedAt is only ever set on a resolved referral_offer (accepted
      // or ignored -- see acceptProOffer/ignoreProOffer in proOffers.ts).
      // Excluding it here is what makes a resolved offer stop showing in the
      // bell. No-op for friend_request_* rows, which never get dismissedAt set.
      where: { userId, dismissedAt: null },
      orderBy: { createdAt: "desc" },
      take: MAX_ITEMS,
      include: { actor: { select: { name: true, image: true } } },
    }),
    listPendingInvites(userId, locale),
  ]);

  const notifications: NotificationListItem[] = [
    ...rows.map((row) => ({
      id: row.id,
      type: row.type,
      actorId: row.actorId,
      actorName: row.actor.name ?? "Anonymous",
      actorImage: row.actor.image,
      friendshipId: row.friendshipId,
      challenge: null,
      readAt: row.readAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    })),
    ...invites.map(({ challenge, invitedBy, readAt, createdAt }) => ({
      id: `challenge-${challenge.id}`,
      type: "challenge_invite" as const,
      actorId: invitedBy.id,
      actorName: invitedBy.name ?? "Anonymous",
      actorImage: invitedBy.image,
      friendshipId: null,
      challenge: { id: challenge.id, topic: challenge.topic },
      readAt: readAt?.toISOString() ?? null,
      createdAt: createdAt.toISOString(),
    })),
  ];

  return {
    notifications: notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, MAX_ITEMS),
    serverNow: now.toISOString(),
  };
}

/** Count of unread notifications for `userId`. */
export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const [notifications, invites] = await Promise.all([
    prisma.inAppNotification.count({ where: { userId, readAt: null } }),
    countUnreadInvites(userId),
  ]);
  return notifications + invites;
}

/** Marks every unread notification for `userId` as read. */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  await Promise.all([
    prisma.inAppNotification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } }),
    markInvitesRead(userId),
  ]);
}
