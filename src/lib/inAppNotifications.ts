import { prisma } from "@/lib/db";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { InAppNotificationType } from "@/generated/prisma/client";

type Client = Prisma.TransactionClient | PrismaClient;

/**
 * Upserts a friend_request_received notification for `userId` (the
 * recipient), triggered by `actorId` (the requester). Write helpers here
 * take an optional tx client (defaulting to the plain `prisma` singleton)
 * rather than requiring one like streak.ts/neurons.ts/premium.ts do --
 * those are only ever called from inside a known transaction, these are
 * meant to also work standalone if a future caller needs that.
 *
 * @@unique([userId, actorId, type]) means a repeat request after a prior
 * decline/cancel refreshes this same row back to unread (readAt: null,
 * createdAt: now) instead of creating a duplicate -- see the comment on
 * InAppNotification in prisma/schema.prisma.
 */
export async function upsertFriendRequestReceived(
  params: { userId: string; actorId: string; friendshipId: string },
  client: Client = prisma
): Promise<void> {
  const { userId, actorId, friendshipId } = params;
  await client.inAppNotification.upsert({
    where: { userId_actorId_type: { userId, actorId, type: InAppNotificationType.friend_request_received } },
    create: { userId, actorId, type: InAppNotificationType.friend_request_received, friendshipId },
    update: { readAt: null, createdAt: new Date(), friendshipId },
  });
}

/**
 * Upserts a friend_request_accepted notification for `userId` (the original
 * requester), triggered by `actorId` (whoever's action completed the
 * acceptance -- the addressee on a normal PATCH accept, or the auto-accepter
 * on sendFriendRequest's crossed-request path).
 */
export async function upsertFriendRequestAccepted(
  params: { userId: string; actorId: string; friendshipId: string },
  client: Client = prisma
): Promise<void> {
  const { userId, actorId, friendshipId } = params;
  await client.inAppNotification.upsert({
    where: { userId_actorId_type: { userId, actorId, type: InAppNotificationType.friend_request_accepted } },
    create: { userId, actorId, type: InAppNotificationType.friend_request_accepted, friendshipId },
    update: { readAt: null, createdAt: new Date(), friendshipId },
  });
}

/**
 * Deletes every friend_request_* notification and challenge invite between
 * this pair of users, in both directions. Used on decline/cancel/unfriend --
 * covers both "wipe the now-stale pending request" and, when the pair were
 * already friends and one of them unfriends the other via the same DELETE
 * route, "wipe the now-stale accepted notification too" (both call sites use
 * the same endpoint, see src/app/api/friends/[friendshipId]/route.ts).
 */
export async function deleteFriendNotificationsBetween(
  userIdA: string,
  userIdB: string,
  client: Client = prisma
): Promise<void> {
  await client.inAppNotification.deleteMany({
    where: {
      type: { in: [InAppNotificationType.friend_request_received, InAppNotificationType.friend_request_accepted] },
      OR: [
        { userId: userIdA, actorId: userIdB },
        { userId: userIdB, actorId: userIdA },
      ],
    },
  });
  await client.quizChallengeInvite.deleteMany({
    where: {
      OR: [
        { userId: userIdA, invitedById: userIdB },
        { userId: userIdB, invitedById: userIdA },
      ],
    },
  });
}
