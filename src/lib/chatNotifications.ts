import { getTranslations } from "next-intl/server";

import { prisma } from "@/lib/db";
import { getUserPreferredLocale } from "@/lib/notifications";
import { isPushConfigured, sendPushToUser } from "@/lib/push";
import { chatDeepLinkPath } from "@/lib/chatLinks";

/**
 * Tells a friend they have new chat messages, gated by
 * NotificationPreference.chatMessageNotifications:
 *
 * - Web Push, right after a message is sent (notifyNewChatMessage, run from
 *   the send route via after()): only for the first unread message from that
 *   sender, and not while the recipient is visibly on the site (the chat
 *   bubble's unread badge already covers them).
 * - Otherwise an evening email digest from the notifications cron
 *   (loadChatDigests) for users without push: messages still unread after
 *   CHAT_DIGEST_MIN_AGE_MS that no earlier digest mentioned. Never includes
 *   message text -- emails get forwarded and archived.
 */

// Presence heartbeats only fire while a tab is visible, every 60s
// (src/lib/presence.ts): seen this recently means "looking at Quizmify now".
export const CHAT_PUSH_SKIP_IF_SEEN_WITHIN_MS = 90_000;
export const CHAT_PUSH_PREVIEW_LENGTH = 100;

export const CHAT_DIGEST_MIN_AGE_MS = 60 * 60 * 1000;
// Older unread messages are left alone rather than surfacing stale chat.
export const CHAT_DIGEST_LOOKBACK_MS = 7 * 24 * 60 * 60 * 1000;

/** Single-line excerpt for a notification body. */
export function chatPreview(body: string, maxLength = CHAT_PUSH_PREVIEW_LENGTH): string {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length <= maxLength ? flat : `${flat.slice(0, maxLength - 1).trimEnd()}…`;
}

type ConversationReadState = {
  userAId: string;
  userBId: string;
  userALastReadAt: Date | null;
  userBLastReadAt: Date | null;
};

function lastReadAtFor(conversation: ConversationReadState, userId: string): Date | null {
  return conversation.userAId === userId ? conversation.userALastReadAt : conversation.userBLastReadAt;
}

function otherParticipant(conversation: ConversationReadState, userId: string): string {
  return conversation.userAId === userId ? conversation.userBId : conversation.userAId;
}

/**
 * Push for a just-sent message. Never throws: a failed notification must not
 * affect the send, which has already been committed.
 */
export async function notifyNewChatMessage(messageId: string, now: Date = new Date()): Promise<void> {
  try {
    if (!isPushConfigured()) return;

    const message = await prisma.chatMessage.findUnique({
      where: { id: messageId },
      select: {
        body: true,
        senderId: true,
        createdAt: true,
        deletedAt: true,
        conversationId: true,
        conversation: {
          select: { userAId: true, userBId: true, userALastReadAt: true, userBLastReadAt: true },
        },
        sender: { select: { name: true } },
      },
    });
    if (!message || message.deletedAt) return;

    const recipientId = otherParticipant(message.conversation, message.senderId);
    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      select: {
        lastSeenAt: true,
        notificationPreference: { select: { chatMessageNotifications: true } },
      },
    });
    if (!recipient || recipient.notificationPreference?.chatMessageNotifications === false) return;
    if (recipient.lastSeenAt && now.getTime() - recipient.lastSeenAt.getTime() < CHAT_PUSH_SKIP_IF_SEEN_WITHIN_MS) {
      return;
    }

    // One push per conversation until it's read: skip when an earlier
    // message from this sender is already waiting unread.
    const lastReadAt = lastReadAtFor(message.conversation, recipientId);
    const earlierUnread = await prisma.chatMessage.count({
      where: {
        conversationId: message.conversationId,
        senderId: message.senderId,
        deletedAt: null,
        createdAt: { lt: message.createdAt, ...(lastReadAt ? { gt: lastReadAt } : {}) },
      },
    });
    if (earlierUnread > 0) return;

    const locale = await getUserPreferredLocale(recipientId);
    const t = await getTranslations({ locale, namespace: "PushNotifications" });
    await sendPushToUser(recipientId, {
      title: message.sender.name?.trim() || t("chatFallbackTitle"),
      body: chatPreview(message.body),
      url: chatDeepLinkPath(message.senderId),
      // Same tag per sender: a newer push replaces the older one on screen.
      tag: `chat-${message.senderId}`,
    });
  } catch (error) {
    console.error("chat message push failed for message", messageId, error);
  }
}

export type ChatDigestSender = { senderId: string; count: number };
export type ChatDigest = { recipientId: string; total: number; senders: ChatDigestSender[] };

export type ChatDigestMessageRow = {
  senderId: string;
  createdAt: Date;
  conversation: ConversationReadState;
};

/**
 * Pure grouping step of the digest: keeps messages the recipient hasn't read
 * and that are newer than their last digest, grouped by recipient then
 * sender (most messages first).
 */
export function buildChatDigests(
  rows: ChatDigestMessageRow[],
  lastDigestAtByRecipient: Map<string, Date>
): ChatDigest[] {
  const byRecipient = new Map<string, Map<string, number>>();

  for (const row of rows) {
    const recipientId = otherParticipant(row.conversation, row.senderId);
    const lastReadAt = lastReadAtFor(row.conversation, recipientId);
    if (lastReadAt && row.createdAt <= lastReadAt) continue;
    const lastDigestAt = lastDigestAtByRecipient.get(recipientId);
    if (lastDigestAt && row.createdAt <= lastDigestAt) continue;

    const senders = byRecipient.get(recipientId) ?? new Map<string, number>();
    senders.set(row.senderId, (senders.get(row.senderId) ?? 0) + 1);
    byRecipient.set(recipientId, senders);
  }

  return [...byRecipient.entries()].map(([recipientId, senders]) => {
    const list = [...senders.entries()]
      .map(([senderId, count]) => ({ senderId, count }))
      .sort((a, b) => b.count - a.count);
    return { recipientId, total: list.reduce((sum, s) => sum + s.count, 0), senders: list };
  });
}

/**
 * Candidate digests for this cron run, before per-user gates (preference,
 * push, friendship, local hour), which the cron applies. Two queries: the
 * unread-window messages and each recipient's last digest time.
 */
export async function loadChatDigests(now: Date): Promise<ChatDigest[]> {
  const rows = await prisma.chatMessage.findMany({
    where: {
      deletedAt: null,
      createdAt: {
        gte: new Date(now.getTime() - CHAT_DIGEST_LOOKBACK_MS),
        lte: new Date(now.getTime() - CHAT_DIGEST_MIN_AGE_MS),
      },
    },
    select: {
      senderId: true,
      createdAt: true,
      conversation: {
        select: { userAId: true, userBId: true, userALastReadAt: true, userBLastReadAt: true },
      },
    },
  });
  if (rows.length === 0) return [];

  const recipientIds = [...new Set(rows.map((row) => otherParticipant(row.conversation, row.senderId)))];
  const lastDigests = await prisma.notificationLog.groupBy({
    by: ["userId"],
    where: { type: "chat_unread_digest", userId: { in: recipientIds } },
    _max: { sentAt: true },
  });
  const lastDigestAtByRecipient = new Map<string, Date>();
  for (const entry of lastDigests) {
    if (entry._max.sentAt) lastDigestAtByRecipient.set(entry.userId, entry._max.sentAt);
  }

  return buildChatDigests(rows, lastDigestAtByRecipient);
}
