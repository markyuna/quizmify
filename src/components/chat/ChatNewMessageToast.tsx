"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import { useChat } from "@/components/chat/ChatProvider";
import { useChatUnreadSummary } from "@/hooks/chat/useChatUnreadCount";

/**
 * In-app "X wrote to you" toast, with a button that opens the conversation.
 * Rides the chat bubble's existing 30 s unread poll (no extra requests): a
 * toast fires when the newest unread message is newer than the one seen at
 * the previous poll. The first poll only sets the baseline, so already
 * unread messages don't toast on page load. Nothing while the chat panel is
 * open (it shows them itself) or mid-quiz (/play/), where a toast would sit
 * over the answers.
 */
export default function ChatNewMessageToast() {
  const t = useTranslations("Chat");
  const pathname = usePathname();
  const { toast } = useToast();
  const { isOpen, openConversation } = useChat();
  const { data } = useChatUnreadSummary();

  // undefined = no poll seen yet (baseline pending); null = nothing unread.
  const lastLatestAtRef = React.useRef<string | null | undefined>(undefined);

  React.useEffect(() => {
    if (!data) return;
    const latestAt = data.latest?.at ?? null;
    const previous = lastLatestAtRef.current;
    lastLatestAtRef.current = latestAt;

    if (previous === undefined || !data.latest || !latestAt) return;
    // Same or older newest message (e.g. after reading the newest chat).
    if (previous !== null && latestAt <= previous) return;
    if (isOpen || pathname?.startsWith("/play/")) return;

    const { userId, name, image } = data.latest;
    toast({
      title: name ? t("newMessageToastTitle", { name }) : t("newMessageToastFallback"),
      action: (
        <ToastAction altText={t("newMessageToastAction")} onClick={() => openConversation(userId, { name, image })}>
          {t("newMessageToastAction")}
        </ToastAction>
      ),
    });
  }, [data, isOpen, pathname, toast, openConversation, t]);

  return null;
}
