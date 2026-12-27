"use client";

import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Check, Clock, Loader2, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import type { LeaderboardEntry } from "@/lib/leaderboard";

type AddFriendIconProps = {
  userId: string;
  name: string;
  state: LeaderboardEntry["friendState"];
};

/** Asks a player in the ranking to be friends; an icon once they are, or once asked. */
export default function AddFriendIcon({ userId, name, state }: AddFriendIconProps) {
  const t = useTranslations("Friends");
  const { toast } = useToast();
  const { mutate, isPending, data: outcome } = useMutation({
    mutationFn: async () => (await axios.post<{ outcome: string }>("/api/friends", { targetUserId: userId })).data.outcome,
    onError: () => toast({ title: t("error"), variant: "destructive" }),
  });

  // They may have asked first, which makes them friends at once.
  const isFriend = state === "friend" || outcome === "auto_accepted" || outcome === "already_friends";
  if (isFriend || state === "requested" || outcome) {
    const Icon = isFriend ? Check : Clock;
    return (
      <span
        role="img"
        aria-label={t(isFriend ? "alreadyFriends" : "alreadyPending")}
        title={t(isFriend ? "alreadyFriends" : "alreadyPending")}
        className={`flex h-11 w-11 shrink-0 items-center justify-center ${isFriend ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    );
  }

  return (
    <Button
      size="icon"
      variant="ghost"
      disabled={isPending}
      onClick={() => mutate()}
      aria-label={`${t("addFriendCta")} – ${name}`}
      className="shrink-0 text-violet-700 dark:text-violet-300"
    >
      {isPending ? (
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        <UserPlus className="h-5 w-5" aria-hidden="true" />
      )}
    </Button>
  );
}
