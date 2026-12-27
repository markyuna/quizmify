import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { UserPlus } from "lucide-react";

import AddFriendButton from "@/components/AddFriendButton";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { formatPublicPlayerName } from "@/lib/playerName";
import { isShareCampaign } from "@/lib/share";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("addFriend.title"),
  };
}

export default async function AddFriendPage({ params, searchParams }: PageProps<"/friends/add/[userId]">) {
  const [session, t, tChat, { userId }, { utm_campaign: campaign }] = await Promise.all([
    getAuthSession(),
    getTranslations("Friends"),
    getTranslations("Chat"),
    params,
    searchParams,
  ]);

  if (!session?.user?.id) {
    const login = authPath("/login", `/friends/add/${encodeURIComponent(userId)}`);
    // The visit is counted on the page the visitor sees, which is the login one.
    redirect(typeof campaign === "string" && isShareCampaign(campaign) ? `${login}&utm_campaign=${campaign}` : login);
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, image: true },
  });
  // Any account can open this page for any player, so never the full name.
  const name = formatPublicPlayerName(target?.name ?? null) ?? tChat("anonymousPlayer");

  return (
    <div className={cn("mx-auto flex w-full max-w-sm flex-col items-center p-6 text-center", DASHBOARD_CARD)}>
      {!target ? (
        <h1 className="text-balance text-base font-bold text-slate-900 dark:text-white">{t("userNotFound")}</h1>
      ) : (
        <>
          <Avatar className="h-20 w-20">
            {target.image && <AvatarImage src={target.image} alt="" />}
            <AvatarFallback>
              <UserPlus className="h-7 w-7" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
          <h1 className="mt-4 text-balance text-xl font-black leading-tight text-slate-900 dark:text-white">
            {t("addFriendTitle", { name })}
          </h1>
          <AddFriendButton targetUserId={target.id} currentUserId={session.user.id} />
        </>
      )}
    </div>
  );
}
