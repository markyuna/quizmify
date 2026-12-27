import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Users } from "lucide-react";

import FriendsManager from "@/components/FriendsManager";
import PlayerPageHeader from "@/components/PlayerPageHeader";
import { authPath } from "@/lib/callbackUrl";
import { getFriendsOverview } from "@/lib/friends";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("friends.title"),
    description: t("friends.description"),
  };
}

export default async function FriendsPage() {
  const [session, t] = await Promise.all([getAuthSession(), getTranslations("Friends")]);

  if (!session?.user?.id) {
    redirect(authPath("/login", "/friends"));
  }

  const overview = await getFriendsOverview(session.user.id);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 sm:space-y-5">
      <PlayerPageHeader
        icon={Users}
        iconClassName="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <FriendsManager initialOverview={overview} invitePath={`/friends/add/${session.user.id}`} />
    </div>
  );
}
