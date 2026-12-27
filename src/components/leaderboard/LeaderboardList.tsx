import { useTranslations } from "next-intl";
import { Crown } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import AddFriendIcon from "@/components/leaderboard/AddFriendIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { LeaderboardEntry } from "@/lib/leaderboard";
import { cn } from "@/lib/utils";

/** First, second and third, left to right as on a real podium. */
const PODIUM = [
  {
    order: "order-2",
    step: "h-24 from-amber-300 to-amber-500 text-amber-950",
    ring: "ring-amber-400",
    avatar: "h-16 w-16 sm:h-20 sm:w-20",
  },
  {
    order: "order-1",
    step: "h-16 from-slate-300 to-slate-400 text-slate-900",
    ring: "ring-slate-400",
    avatar: "h-12 w-12 sm:h-16 sm:w-16",
  },
  {
    order: "order-3",
    step: "h-12 from-orange-300 to-orange-400 text-orange-950",
    ring: "ring-orange-400",
    avatar: "h-12 w-12 sm:h-16 sm:w-16",
  },
] as const;

function PlayerAvatar({ entry, name, className }: { entry: LeaderboardEntry; name: string; className: string }) {
  return (
    <Avatar className={className}>
      {entry.image && <AvatarImage src={entry.image} alt="" />}
      <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

/** What an entry's figures mean on this board. */
export function useEntryText(byTopic: boolean) {
  const t = useTranslations("Leaderboard");
  const tChat = useTranslations("Chat");
  return (entry: LeaderboardEntry) => ({
    name: entry.name ?? tChat("anonymousPlayer"),
    value: byTopic ? t("correctCount", { count: entry.value }) : `${entry.value} XP`,
    detail: byTopic ? t("quizzesPlayed", { count: entry.detail }) : t("levelLabel", { level: entry.detail }),
  });
}

/** The ranking's players: a podium for the first three on the first page, rows for the rest. */
export default function LeaderboardList({ entries, byTopic }: { entries: LeaderboardEntry[]; byTopic: boolean }) {
  const t = useTranslations("Leaderboard");
  const describe = useEntryText(byTopic);
  const hasPodium = entries.length >= 3 && entries[0].rank === 1;
  const rows = hasPodium ? entries.slice(3) : entries;

  return (
    <div className={cn("overflow-hidden", DASHBOARD_CARD)}>
      {hasPodium && (
        <ol className="flex items-end gap-2 bg-gradient-to-b from-violet-500/15 to-transparent px-3 pt-5 sm:gap-4 sm:px-6">
          {entries.slice(0, 3).map((entry, index) => {
            const { name, value, detail } = describe(entry);
            const style = PODIUM[index];
            return (
              <li key={entry.userId} className={cn("flex min-w-0 flex-1 flex-col items-center text-center", style.order)}>
                {index === 0 && <Crown className="mb-1 h-6 w-6 fill-amber-400 text-amber-500" aria-hidden="true" />}
                <PlayerAvatar entry={entry} name={name} className={cn("ring-4", style.ring, style.avatar)} />
                <p className="mt-2 max-w-full text-sm font-bold leading-4 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                  {name}
                  {entry.friendState === "self" && <span className="text-violet-700 dark:text-violet-300"> {t("you")}</span>}
                </p>
                <p className="mt-0.5 text-sm font-black leading-5 tabular-nums text-slate-900 dark:text-white">{value}</p>
                <p className="text-xs leading-4 text-slate-600 dark:text-slate-300">{detail}</p>
                {entry.friendState === "self" ? (
                  <span className="h-2" />
                ) : (
                  <AddFriendIcon userId={entry.userId} name={name} state={entry.friendState} />
                )}
                <p
                  className={cn(
                    "animate-podium-rise flex w-full items-start justify-center rounded-t-2xl bg-gradient-to-b pt-1.5 text-2xl font-black leading-none",
                    style.step
                  )}
                >
                  <span className="sr-only">{t("rankLabel", { rank: entry.rank })}</span>
                  <span aria-hidden="true">{entry.rank}</span>
                </p>
              </li>
            );
          })}
        </ol>
      )}

      {rows.length > 0 && (
        <ol className="divide-y divide-slate-200/80 dark:divide-white/10">
          {rows.map((entry) => {
            const { name, value, detail } = describe(entry);
            const isSelf = entry.friendState === "self";
            return (
              <li
                key={entry.userId}
                className={cn("flex min-h-15 items-center gap-2.5 px-3 py-2 sm:px-5", isSelf && "bg-violet-100/80 dark:bg-violet-500/15")}
              >
                <span className="w-7 shrink-0 text-center text-sm font-black tabular-nums text-slate-600 dark:text-slate-300">
                  <span className="sr-only">{t("rankLabel", { rank: entry.rank })}</span>
                  <span aria-hidden="true">{entry.rank}</span>
                </span>
                <PlayerAvatar entry={entry} name={name} className="h-10 w-10" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                    {name}
                    {isSelf && <span className="font-bold text-violet-700 dark:text-violet-300"> {t("you")}</span>}
                  </span>
                  <span className="block text-xs leading-4 text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-900 dark:text-white">{value}</span> · {detail}
                  </span>
                </span>
                {!isSelf && <AddFriendIcon userId={entry.userId} name={name} state={entry.friendState} />}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
