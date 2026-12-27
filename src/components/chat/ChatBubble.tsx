"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";

import { useChat } from "@/components/chat/ChatProvider";
import { useChatUnreadCount } from "@/hooks/chat/useChatUnreadCount";

type Props = {
  restoreFocus: boolean;
  // Starts downloading the panel's chunk ahead of the click.
  onPreload: () => void;
};

export default function ChatBubble({ restoreFocus, onPreload }: Props) {
  const t = useTranslations("Chat");
  const { open } = useChat();
  const { data: unread = 0 } = useChatUnreadCount();
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (restoreFocus) buttonRef.current?.focus();
  }, [restoreFocus]);

  return (
    <button
      ref={buttonRef}
      type="button"
      data-chat-bubble
      onClick={open}
      onPointerEnter={onPreload}
      onFocus={onPreload}
      onTouchStart={onPreload}
      aria-label={t("bubbleLabel", { count: unread })}
      // Above whatever is pinned to the bottom edge: the installed app's nav
      // and a page's own action bar (see globals.css).
      className="fixed bottom-4 right-4 z-30 app-shell:absolute mb-[max(calc(var(--app-nav-height)+var(--bottom-bar-height)),env(safe-area-inset-bottom))] inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 text-white shadow-lg shadow-violet-500/30 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white dark:ring-slate-950"
        >
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </button>
  );
}
