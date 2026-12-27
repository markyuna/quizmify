"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check, Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import type { InvitableFriend } from "@/lib/challengeInvites";

/** With more friends than this, a search field shows above them. */
const SEARCH_THRESHOLD = 6;

/** Lowercase and without accents, so "lea" finds "Léa". */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

type InviteFriendsProps = {
  challengeId: string;
  /** Nothing shows when it's empty. */
  friends: InvitableFriend[];
};

/** The creator's friends on Quizmify, each with a button that sends them the challenge. */
export default function InviteFriends({ challengeId, friends }: InviteFriendsProps) {
  const t = useTranslations("Challenge");
  const { toast } = useToast();
  const headingId = React.useId();
  const [query, setQuery] = React.useState("");
  const [sending, setSending] = React.useState<string[]>([]);
  const [invited, setInvited] = React.useState<string[]>([]);
  const [announcement, setAnnouncement] = React.useState("");

  if (friends.length === 0) return null;

  async function invite({ userId, name }: InvitableFriend) {
    setSending((ids) => [...ids, userId]);
    try {
      const response = await fetch(`/api/challenge/${challengeId}/invites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: userId }),
      });
      if (response.ok) {
        setInvited((ids) => [...ids, userId]);
        setAnnouncement(t("friendInvited", { name }));
      } else {
        const { error } = await response.json().catch(() => ({ error: null }));
        toast({
          title: t(error === "RATE_LIMITED" ? "inviteLimit" : error === "NOT_FRIENDS" ? "inviteNotFriends" : "inviteFailed"),
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: t("inviteFailed"), variant: "destructive" });
    }
    setSending((ids) => ids.filter((id) => id !== userId));
  }

  const search = normalize(query.trim());
  const visible = friends.filter((friend) => normalize(friend.name).includes(search));

  return (
    <section aria-labelledby={headingId} className="min-w-0 text-left">
      <h3 id={headingId} className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
        {t("friendsTitle")}
      </h3>
      {friends.length > SEARCH_THRESHOLD && (
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("friendsSearch")}
          aria-label={t("friendsSearch")}
          // 16px: below that, iPhones zoom the page in when the field is tapped.
          className="mb-2 text-base"
        />
      )}
      {visible.length === 0 ? (
        <p className="py-3 text-sm text-slate-600 dark:text-slate-300">{t("friendsNoMatch")}</p>
      ) : (
        // Cut mid-row, so it's clear there are more below.
        <ul className="max-h-[11.5rem] divide-y divide-slate-200 overflow-y-auto overscroll-contain dark:divide-white/10">
          {visible.map((friend) => {
            const { userId, name, image } = friend;
            const state = invited.includes(userId) ? "invited" : friend.state;
            const isSending = sending.includes(userId);
            return (
              <li key={userId} className="flex min-h-13 items-center gap-3 py-1.5 pr-1">
                <Avatar className="h-9 w-9">
                  {image && <AvatarImage src={image} alt="" />}
                  <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 text-sm font-medium leading-5 text-slate-800 [overflow-wrap:anywhere] dark:text-slate-100">
                  {name}
                </span>
                {state === "invitable" ? (
                  <Button
                    size="sm"
                    className="h-10 shrink-0"
                    disabled={isSending}
                    aria-label={t("inviteFriendLabel", { name })}
                    onClick={() => invite(friend)}
                  >
                    {isSending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />}
                    {t("inviteFriend")}
                  </Button>
                ) : (
                  <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t(state === "invited" ? "invited" : "played")}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
