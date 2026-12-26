import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Gift, Trophy, Users } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { loadSection } from "@/components/dashboard/loadSection";
import { getAcceptedFriendIds } from "@/lib/friends";
import { getUserGlobalRank } from "@/lib/leaderboard";
import { getReferralStats } from "@/lib/referrals";
import { cn } from "@/lib/utils";

/** Ranking, friends and invitations. A figure that can't load leaves just its link. */
export default async function CommunityCards({ userId }: { userId: string }) {
  const [tLeaderboard, tFriends, tReferrals, ranking, friends, referrals] = await Promise.all([
    getTranslations("Leaderboard"),
    getTranslations("Friends"),
    getTranslations("Referrals"),
    loadSection("ranking", async () => ({ rank: await getUserGlobalRank(userId) })),
    loadSection("friends", () => getAcceptedFriendIds(userId)),
    loadSection("referrals", () => getReferralStats(userId)),
  ]);

  const cards = [
    {
      href: "/leaderboard",
      icon: Trophy,
      color: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
      title: tLeaderboard("title"),
      note:
        ranking &&
        (ranking.rank !== null ? tLeaderboard("yourRank", { rank: ranking.rank }) : tLeaderboard("notRankedGlobal")),
    },
    {
      href: "/friends",
      icon: Users,
      color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
      title: tFriends("badge"),
      note: friends && tFriends("friendCount", { count: friends.length }),
    },
    {
      href: "/referrals",
      icon: Gift,
      color: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
      title: tReferrals("title"),
      note:
        referrals && referrals.referralCount > 0
          ? `${tReferrals("referralCount")}: ${referrals.referralCount} · ${tReferrals("daysEarned")}: ${referrals.totalDaysEarned}`
          : null,
    },
  ];

  return (
    <ul className="grid gap-2 sm:gap-3 md:grid-cols-3">
      {cards.map(({ href, icon: Icon, color, title, note }) => (
        <li key={href}>
          <Link
            href={href}
            className={cn("card-lift sheen group flex h-full items-center gap-3 p-3 sm:p-4", DASHBOARD_CARD)}
          >
            <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", color)}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold leading-5 text-slate-900 dark:text-white">{title}</span>
              {note && <span className="block text-xs leading-4 text-slate-600 dark:text-slate-300">{note}</span>}
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-slate-400 transition-transform motion-safe:group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
