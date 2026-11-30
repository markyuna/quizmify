"use client";

import * as React from "react";

import { CHAT_DEEP_LINK_PARAM } from "@/lib/chatLinks";

// What the header needs to show about the open conversation's friend,
// captured when it is opened so it doesn't depend on the contacts query
// cache, which is garbage-collected a few minutes after the list unmounts.
export type ChatActiveContact = { name: string | null; image: string | null };

type ChatContextValue = {
  isOpen: boolean;
  // The conversation shown in the panel; null = the contacts list.
  activeUserId: string | null;
  // Set together with activeUserId when the caller provides it, cleared by
  // back(). Kept by close(), like activeUserId.
  activeContact: ChatActiveContact | null;
  open: () => void;
  // restoreFocus defaults to true (Esc, the X button). A click outside
  // passes false: focus belongs to whatever the user just clicked.
  close: (options?: { restoreFocus?: boolean }) => void;
  // Whether the bubble should take focus back after the last close.
  restoreFocusOnClose: boolean;
  openConversation: (userId: string, contact?: ChatActiveContact) => void;
  back: () => void;
  // Unsent text per conversation, in memory only (never persisted).
  getDraft: (userId: string) => string;
  setDraft: (userId: string, text: string) => void;
  clearDrafts: () => void;
};

const ChatContext = React.createContext<ChatContextValue | null>(null);

/**
 * Panel state for the friends chat, no UI. Closing keeps activeUserId, so
 * reopening returns to the same conversation; polling still stops, since
 * hooks gate on isOpen (useChatMessages' `active`, useChatContacts'
 * `enabled`). Lives above the page tree so any page (e.g. /friends) can
 * call openConversation().
 */
export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeUserId, setActiveUserId] = React.useState<string | null>(null);
  const [activeContact, setActiveContact] = React.useState<ChatActiveContact | null>(null);
  const [restoreFocusOnClose, setRestoreFocusOnClose] = React.useState(true);

  // Stable identities, so consumers can list them as effect dependencies.
  const open = React.useCallback(() => setIsOpen(true), []);
  const close = React.useCallback((options?: { restoreFocus?: boolean }) => {
    setRestoreFocusOnClose(options?.restoreFocus ?? true);
    setIsOpen(false);
  }, []);
  const openConversation = React.useCallback((userId: string, contact?: ChatActiveContact) => {
    setActiveUserId(userId);
    setActiveContact(contact ?? null);
    setIsOpen(true);
  }, []);
  const back = React.useCallback(() => {
    setActiveUserId(null);
    setActiveContact(null);
  }, []);

  // Deep link from a chat push/email: /?chat=<friendId> opens that
  // conversation, /?chat=open the list. Read once on load (a notification tap
  // is always a full navigation), then stripped so a reload or a shared URL
  // doesn't reopen it. ChatRoot only renders the panel once signed in, and
  // resets it on sign-out; access is still checked server-side per request.
  React.useEffect(() => {
    const url = new URL(window.location.href);
    const target = url.searchParams.get(CHAT_DEEP_LINK_PARAM);
    if (!target) return;

    if (target === "open") open();
    else if (/^[A-Za-z0-9_-]{1,64}$/.test(target)) openConversation(target);

    url.searchParams.delete(CHAT_DEEP_LINK_PARAM);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, [open, openConversation]);

  // Drafts live in a ref: typing must not re-render every context consumer.
  // Memory only -- gone on reload, and cleared on sign-out by ChatRoot.
  const draftsRef = React.useRef(new Map<string, string>());
  const getDraft = React.useCallback((userId: string) => draftsRef.current.get(userId) ?? "", []);
  const setDraft = React.useCallback((userId: string, text: string) => {
    if (text) draftsRef.current.set(userId, text);
    else draftsRef.current.delete(userId);
  }, []);
  const clearDrafts = React.useCallback(() => draftsRef.current.clear(), []);

  const value = React.useMemo<ChatContextValue>(
    () => ({
      isOpen,
      activeUserId,
      activeContact,
      open,
      close,
      restoreFocusOnClose,
      openConversation,
      back,
      getDraft,
      setDraft,
      clearDrafts,
    }),
    [
      isOpen,
      activeUserId,
      activeContact,
      open,
      close,
      restoreFocusOnClose,
      openConversation,
      back,
      getDraft,
      setDraft,
      clearDrafts,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const context = React.useContext(ChatContext);
  if (!context) throw new Error("useChat must be used inside <ChatProvider>");
  return context;
}
