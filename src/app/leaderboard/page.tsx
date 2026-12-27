import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Trophy, UserPlus } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import LeaderboardList from "@/components/leaderboard/LeaderboardList";
import OwnPlace from "@/components/leaderboard/OwnPlace";
import TopicFilter from "@/components/leaderboard/TopicFilter";
import Pagination, { parsePage } from "@/components/Pagination";
import PlayerPageHeader from "@/components/PlayerPageHeader";
import TabBar from "@/components/TabBar";
import { buttonVariants } from "@/components/ui/button";
import { authPath } from "@/lib/callbackUrl";
import { getLeaderboardPage, getLeaderboardTopics, type LeaderboardScope } from "@/lib/leaderboard";
import { getAuthSession } from "@/lib/nextauth";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("leaderboard.title"),
    description: t("leaderboard.description"),
  };
}

function leaderboardHref(scope: LeaderboardScope, topic: string | null, page = 1): string {
  const params = new URLSearchParams();
  if (scope === "friends") params.set("scope", scope);
  if (topic) params.set("topic", topic);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/leaderboard?${query}` : "/leaderboard";
}

export default async function LeaderboardPage({ searchParams }: PageProps<"/leaderboard">) {
  const [session, params, t] = await Promise.all([getAuthSession(), searchParams, getTranslations("Leaderboard")]);
  const scope: LeaderboardScope = params.scope === "friends" ? "friends" : "global";
  const topic = typeof params.topic === "string" && params.topic.trim() ? params.topic.slice(0, 200) : null;

  if (!session?.user?.id) {
    redirect(authPath("/login", leaderboardHref(scope, topic)));
  }

  const [board, topics] = await Promise.all([
    getLeaderboardPage({ userId: session.user.id, scope, topic, page: parsePage(params.page) }),
    getLeaderboardTopics(),
  ]);
  const byTopic = topic !== null;
  const askForFriends = scope === "friends" && !board.hasFriends;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 sm:space-y-4">
      <PlayerPageHeader
        icon={Trophy}
        iconClassName="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <TabBar
        ariaLabel={t("title")}
        activeKey={scope}
        items={[
          { key: "global", label: t("tabAll"), href: leaderboardHref("global", topic) },
          { key: "friends", label: t("tabFriends"), href: leaderboardHref("friends", topic) },
        ]}
      />

      {askForFriends ? (
        <section className={cn("p-6 text-center sm:p-8", DASHBOARD_CARD)}>
          <h2 className="text-balance text-base font-bold text-slate-900 dark:text-white">{t("noFriendsTitle")}</h2>
          <p className="mx-auto mt-1 max-w-sm text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
            {t("noFriendsText")}
          </p>
          <Link href="/friends" className={cn(buttonVariants(), "sheen mt-4")}>
            <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("noFriendsCta")}
          </Link>
        </section>
      ) : (
        <>
          {topics.length > 0 && (
            <TopicFilter
              label={t("topicsLabel")}
              activeKey={topic ?? ""}
              items={[
                { key: "", label: t("allTopics"), href: leaderboardHref(scope, null) },
                // One opened from a link may not be among the most played.
                ...(topic && !topics.includes(topic) ? [topic] : []).concat(topics).map((name) => ({
                  key: name,
                  label: name,
                  href: leaderboardHref(scope, name),
                })),
              ]}
            />
          )}
          <OwnPlace
            self={board.self}
            byTopic={byTopic}
            listHref={
              board.self && board.self.page !== board.page ? leaderboardHref(scope, topic, board.self.page) : null
            }
          />
          {board.entries.length > 0 ? (
            <LeaderboardList entries={board.entries} byTopic={byTopic} />
          ) : (
            <p className={cn("p-6 text-center text-sm text-slate-600 dark:text-slate-300", DASHBOARD_CARD)}>
              {t("empty")}
            </p>
          )}
          <Pagination
            page={board.page}
            totalPages={board.totalPages}
            hrefForPage={(page) => leaderboardHref(scope, topic, page)}
          />
        </>
      )}
    </div>
  );
}
