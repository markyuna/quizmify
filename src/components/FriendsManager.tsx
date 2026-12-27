"use client";

import * as React from "react";
import Link from "next/link";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { Check, Copy, Flame, Loader2, MessageCircle, Trophy, UserMinus, X } from "lucide-react";

import { useChat } from "@/components/chat/ChatProvider";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import ShareLinkButton from "@/components/ShareLinkButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import type { FriendRequestSummary, FriendsOverview, FriendSummary } from "@/lib/friends";
import { isOnline } from "@/lib/presence";
import { formatRelativeTime } from "@/lib/relativeTime";
import { buildShareUrl } from "@/lib/share";
import { cn } from "@/lib/utils";

const CARD = cn("p-4 sm:p-5", DASHBOARD_CARD);
const HEADING = "text-base font-bold leading-tight text-slate-900 dark:text-white";
const NAME = "text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white";

type FriendsManagerProps = {
  initialOverview: FriendsOverview;
  /** Page where whoever opens the link can ask this player to be friends. */
  invitePath: string;
};

export default function FriendsManager({ initialOverview, invitePath }: FriendsManagerProps) {
  const t = useTranslations("Friends");
  const tChat = useTranslations("Chat");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  // Kept while the dialog closes, so its text doesn't change on the way out.
  const [removing, setRemoving] = React.useState<FriendSummary | null>(null);
  const [confirming, setConfirming] = React.useState(false);

  const { data: overview } = useQuery({
    queryKey: ["friends-overview"],
    queryFn: async () => (await axios.get<FriendsOverview>("/api/friends")).data,
    initialData: initialOverview,
    // Keeps presence up to date; pauses while the tab is hidden.
    refetchInterval: 60_000,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["friends-overview"] });
  const onError = () => {
    toast({ title: t("error"), variant: "destructive" });
    // Often a request the other side has already answered or cancelled.
    refresh();
  };

  const respond = useMutation({
    mutationFn: ({ friendshipId, action }: { friendshipId: string; action: "accept" | "decline" }) =>
      axios.patch(`/api/friends/${friendshipId}`, { action }),
    onSuccess: refresh,
    onError,
  });
  const remove = useMutation({
    mutationFn: (friendshipId: string) => axios.delete(`/api/friends/${friendshipId}`),
    onSuccess: refresh,
    onError,
    onSettled: () => setConfirming(false),
  });

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(buildShareUrl(window.location.origin, invitePath, "friend-invite"));
      toast({ title: t("linkCopied") });
    } catch {
      toast({ title: t("error"), variant: "destructive" });
    }
  }

  const requestName = (request: FriendRequestSummary) => request.name ?? tChat("anonymousPlayer");

  return (
    <div className="space-y-4">
      {overview.incomingRequests.length > 0 && (
        <section className={cn(CARD, "border-violet-300 dark:border-violet-400/40")}>
          <h2 className={HEADING}>{t("incomingRequests")}</h2>
          <ul className="mt-3 space-y-3">
            {overview.incomingRequests.map((request) => {
              const name = requestName(request);
              return (
                <RequestRow key={request.friendshipId} name={name} image={request.image}>
                  <Button
                    size="icon"
                    disabled={respond.isPending}
                    onClick={() => respond.mutate({ friendshipId: request.friendshipId, action: "accept" })}
                    aria-label={`${t("accept")} – ${name}`}
                  >
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={respond.isPending}
                    onClick={() => respond.mutate({ friendshipId: request.friendshipId, action: "decline" })}
                    aria-label={`${t("decline")} – ${name}`}
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </RequestRow>
              );
            })}
          </ul>
        </section>
      )}

      <section className={cn(CARD, "bg-gradient-to-br from-violet-500/15 via-transparent to-cyan-500/15")}>
        <h2 className={HEADING}>{t("inviteTitle")}</h2>
        <p className="mt-1 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{t("inviteText")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <ShareLinkButton
            path={invitePath}
            campaign="friend-invite"
            text={t("shareText")}
            variant="default"
            className="sheen flex-1 sm:flex-none"
          />
          <Button variant="outline" onClick={copyLink} className="flex-1 sm:flex-none">
            <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("copyLink")}
          </Button>
        </div>
      </section>

      {overview.friends.length === 0 ? (
        <section className={cn(CARD, "text-center")}>
          <h2 className={HEADING}>{t("noFriendsYet")}</h2>
          <p className="mx-auto mt-1 max-w-sm text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
            {t("noFriendsHint")}
          </p>
        </section>
      ) : (
        <section className={cn("overflow-hidden", DASHBOARD_CARD)}>
          <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3 sm:px-5">
            <h2 className={HEADING}>{t("friendCount", { count: overview.friends.length })}</h2>
            <Link
              href="/leaderboard?scope=friends"
              className="-mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-right text-sm font-semibold leading-tight text-violet-700 transition hover:bg-violet-100 active:scale-95 dark:text-violet-300 dark:hover:bg-violet-500/15"
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t("seeRanking")}
            </Link>
          </div>
          <ul className="divide-y divide-slate-200/80 dark:divide-white/10">
            {overview.friends.map((friend) => (
              <FriendRow
                key={friend.friendshipId}
                friend={friend}
                serverNow={overview.serverNow}
                onRemove={() => {
                  setRemoving(friend);
                  setConfirming(true);
                }}
              />
            ))}
          </ul>
        </section>
      )}

      {overview.outgoingRequests.length > 0 && (
        <section className={CARD}>
          <h2 className={HEADING}>{t("outgoingRequests")}</h2>
          <ul className="mt-3 space-y-3">
            {overview.outgoingRequests.map((request) => {
              const name = requestName(request);
              return (
                <RequestRow key={request.friendshipId} name={name} image={request.image}>
                  <Button
                    variant="outline"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(request.friendshipId)}
                    aria-label={`${t("cancel")} – ${name}`}
                    className="px-3"
                  >
                    {t("cancel")}
                  </Button>
                </RequestRow>
              );
            })}
          </ul>
        </section>
      )}

      <Dialog open={confirming} onOpenChange={(open) => !open && !remove.isPending && setConfirming(false)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-3xl">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="text-balance leading-tight">
              {t("removeTitle", { name: removing?.name ?? "" })}
            </DialogTitle>
            <DialogDescription className="text-pretty">{t("removeText")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row gap-2 space-x-0 sm:space-x-0">
            <Button variant="outline" disabled={remove.isPending} onClick={() => setConfirming(false)} className="flex-1">
              {t("cancel")}
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => removing && remove.mutate(removing.friendshipId)}
              className="flex-1"
            >
              {remove.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {t("remove")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PersonAvatar({ name, image, online }: { name: string; image: string | null; online?: boolean }) {
  return (
    <span className="relative shrink-0">
      <Avatar className="h-11 w-11">
        {image && <AvatarImage src={image} alt="" />}
        <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      {online && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950"
        />
      )}
    </span>
  );
}

function RequestRow({ name, image, children }: { name: string; image: string | null; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <PersonAvatar name={name} image={image} />
      <span className={cn("min-w-0 flex-1", NAME)}>{name}</span>
      <span className="flex shrink-0 gap-2">{children}</span>
    </li>
  );
}

function FriendRow({ friend, serverNow, onRemove }: { friend: FriendSummary; serverNow: string; onRemove: () => void }) {
  const t = useTranslations("Friends");
  const tChat = useTranslations("Chat");
  const locale = useLocale();
  const { openConversation } = useChat();
  const { name, image, lastSeenAt } = friend;
  const online = lastSeenAt !== null && isOnline(new Date(lastSeenAt), new Date(serverNow));

  return (
    <li className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
      <PersonAvatar name={name} image={image} online={online} />
      <div className="min-w-0 flex-1">
        <p className={NAME}>{name}</p>
        <p className="flex flex-wrap items-center gap-x-2 text-xs leading-4 text-slate-600 dark:text-slate-300">
          <span>
            {t("levelLabel", { level: friend.level })} · {friend.xp} XP
          </span>
          {friend.currentStreak > 0 && (
            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-700 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span aria-hidden="true">{friend.currentStreak}</span>
              <span className="sr-only">{t("streakDays", { count: friend.currentStreak })}</span>
            </span>
          )}
        </p>
        {lastSeenAt && (
          <p className={cn("text-xs leading-4", online ? "text-emerald-700 dark:text-emerald-300" : "text-slate-600 dark:text-slate-300")}>
            {online ? t("online") : t("lastSeenAgo", { time: formatRelativeTime(lastSeenAt, serverNow, locale) })}
          </p>
        )}
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          size="icon"
          variant="outline"
          onClick={() => openConversation(friend.userId, { name, image })}
          aria-label={tChat("openConversation", { name })}
          className="text-violet-700 dark:text-violet-300"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </Button>
        <Button size="icon" variant="ghost" onClick={onRemove} aria-label={t("removeFriend", { name })}>
          <UserMinus className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
