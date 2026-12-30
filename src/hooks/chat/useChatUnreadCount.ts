"use client";

import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import type { ChatUnreadSummary } from "@/lib/chat";
import { chatKeys } from "@/hooks/chat/chatKeys";
import { isClientError, retryUnlessClientError } from "@/lib/chatErrors";

async function fetchUnreadSummary(): Promise<ChatUnreadSummary> {
  return (await axios.get<ChatUnreadSummary>("/api/chat/unread-count")).data;
}

/**
 * The chat bubble's badge (and, via useChatUnreadSummary, who wrote last).
 * Every 60 s while the tab is visible, plus on window focus (NotificationBell
 * polls half as often: a message is more urgent than a notification). Reads
 * useSession() only for its status -- never calls update(), so it can't count
 * as activity for the idle timeout. Stops polling after any 4xx (e.g. a 401 once the session expired server-side)
 * instead of hammering the route. Both hooks share one query and one poll.
 */
function useUnreadQuery<T>(select: (summary: ChatUnreadSummary) => T) {
  const { status } = useSession();

  return useQuery({
    queryKey: chatKeys.unreadCount,
    queryFn: fetchUnreadSummary,
    select,
    enabled: status === "authenticated",
    refetchInterval: (query) => (isClientError(query.state.error) ? false : 60_000),
    refetchOnWindowFocus: (query) => !isClientError(query.state.error),
    retry: retryUnlessClientError,
  });
}

const selectCount = (summary: ChatUnreadSummary) => summary.count;
const selectSummary = (summary: ChatUnreadSummary) => summary;

export function useChatUnreadCount() {
  return useUnreadQuery(selectCount);
}

export function useChatUnreadSummary() {
  return useUnreadQuery(selectSummary);
}
