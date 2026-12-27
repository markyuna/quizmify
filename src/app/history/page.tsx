import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { History } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import NeuronHistoryList from "@/components/history/NeuronHistoryList";
import PurchaseToast from "@/components/history/PurchaseToast";
import RecentPacks from "@/components/history/RecentPacks";
import QuizHistoryList from "@/components/history/QuizHistoryList";
import { parsePage } from "@/components/Pagination";
import PlayerPageHeader from "@/components/PlayerPageHeader";
import NeuronsShop from "@/components/shop/NeuronsShop";
import TabBar from "@/components/TabBar";
import { buttonVariants } from "@/components/ui/button";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { isEffectivelyPro } from "@/lib/paywall";
import { PUZZLE_DU_JOUR_DAILY_LIMIT } from "@/lib/puzzleDuJour";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("history.title"),
    description: t("history.description"),
  };
}

const QUIZZES_PATH = "/history";
const NEURONS_PATH = "/history?tab=neurons";

export default async function HistoryPage({ searchParams }: PageProps<"/history">) {
  const [session, params, t] = await Promise.all([getAuthSession(), searchParams, getTranslations("HistoryPage")]);
  const showNeurons = params.tab === "neurons";
  const page = parsePage(params.page);

  if (!session?.user?.id) {
    // Back from a payment too: the shop returns here, and sessions end after 30 idle minutes.
    const purchase = params.purchase === "success" || params.purchase === "canceled" ? params.purchase : null;
    redirect(authPath("/login", showNeurons ? `${NEURONS_PATH}${purchase ? `&purchase=${purchase}` : ""}` : QUIZZES_PATH));
  }
  const userId = session.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { timezone: true, neuronsBalance: true, subscriptionStatus: true, premiumUntil: true },
  });
  const timeZone = user?.timezone ?? undefined;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 sm:space-y-5">
      <PlayerPageHeader
        icon={History}
        iconClassName="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        title={t("title")}
      />
      <TabBar
        ariaLabel={t("title")}
        activeKey={showNeurons ? "neurons" : "quizzes"}
        items={[
          { key: "quizzes", label: t("tabQuizzes"), href: QUIZZES_PATH },
          { key: "neurons", label: t("tabNeurons"), href: NEURONS_PATH },
        ]}
      />

      {showNeurons ? (
        <>
          <Suspense fallback={null}>
            <PurchaseToast />
          </Suspense>
          <NeuronBalance balance={user?.neuronsBalance ?? 0} isPro={user !== null && isEffectivelyPro(user)} />
          <div className={cn("p-4 sm:p-5", DASHBOARD_CARD)}>
            <NeuronsShop />
          </div>
          <RecentPacks userId={userId} timeZone={timeZone} />
          <NeuronHistoryList
            userId={userId}
            timeZone={timeZone}
            page={page}
            hrefForPage={(target) => (target === 1 ? NEURONS_PATH : `${NEURONS_PATH}&page=${target}`)}
          />
        </>
      ) : (
        <QuizHistoryList
          userId={userId}
          timeZone={timeZone}
          page={page}
          hrefForPage={(target) => (target === 1 ? QUIZZES_PATH : `${QUIZZES_PATH}?page=${target}`)}
        />
      )}
    </div>
  );
}

async function NeuronBalance({ balance, isPro }: { balance: number; isPro: boolean }) {
  const t = await getTranslations("NeuronHistory");
  return (
    <section className={cn("space-y-3 p-4 sm:p-5", DASHBOARD_CARD)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3">
          <Image src="/icono-neurona/neurona-hex-48.png" alt="" width={40} height={40} />
          <p>
            <span className="block text-xs font-semibold leading-4 text-slate-600 dark:text-slate-300">
              {t("balanceLabel")}
            </span>
            <span className="block text-3xl font-black leading-none tabular-nums text-slate-900 dark:text-white">
              {balance}
            </span>
          </p>
        </div>
        <Link href="/categories" className={cn(buttonVariants({ variant: "outline" }), "sheen")}>
          {t("earnMore")}
        </Link>
      </div>
      <p className="text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{t("howItWorks")}</p>
      {isPro && (
        <p className="text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
          {t("howItWorksPro", { puzzles: PUZZLE_DU_JOUR_DAILY_LIMIT })}
        </p>
      )}
    </section>
  );
}
