// Deep links into the friends chat, shared by the server (push and email
// notifications, src/lib/chatNotifications.ts) and ChatProvider, which reads
// the param on load. Kept free of server imports so the client can use it.

/** Query param ChatProvider reads: a friend's user id, or "open" for the list. */
export const CHAT_DEEP_LINK_PARAM = "chat";

export function chatDeepLinkPath(friendId: string | null): string {
  return `/?${CHAT_DEEP_LINK_PARAM}=${encodeURIComponent(friendId ?? "open")}`;
}
