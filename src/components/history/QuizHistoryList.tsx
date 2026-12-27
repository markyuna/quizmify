import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Sparkles } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import ExportPdfButton from "@/components/ExportPdfButton";
import Pagination from "@/components/Pagination";
import QuizAttemptRow from "@/components/QuizAttemptRow";
import { buttonVariants } from "@/components/ui/button";
import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";
import { cn, formatTimeDelta } from "@/lib/utils";

const PAGE_SIZE = 20;

type QuizHistoryListProps = {
  userId: string;
  /** The player's own time zone, once known. */
  timeZone: string | undefined;
  page: number;
  hrefForPage: (page: number) => string;
};

/** Every quiz the player has finished, newest first. */
export default async function QuizHistoryList({ userId, timeZone, page: requestedPage, hrefForPage }: QuizHistoryListProps) {
  const [t, tList, locale, total] = await Promise.all([
    getTranslations("HistoryPage"),
    getTranslations("HistoryComponent"),
    getRequestLocale(),
    prisma.attempt.count({ where: { userId } }),
  ]);

  if (total === 0) {
    return (
      <div className={cn("p-6 text-center sm:p-8", DASHBOARD_CARD)}>
        <p className="text-base font-bold text-slate-900 dark:text-white">{tList("noAttemptsYet")}</p>
        <p className="mx-auto mt-1 max-w-sm text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
          {t("emptyText")}
        </p>
        <Link href="/quiz" className={cn(buttonVariants(), "sheen mt-4")}>
          <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("playCta")}
        </Link>
      </div>
    );
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const page = Math.min(requestedPage, totalPages);
  const attempts = await prisma.attempt.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      score: true,
      createdAt: true,
      correctAnswers: true,
      totalQuestions: true,
      timeSpent: true,
      game: { select: { id: true, topic: true } },
    },
  });
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone });

  return (
    <div className={cn("space-y-3 p-3 sm:p-4", DASHBOARD_CARD)}>
      <h2 className="px-1 text-base font-bold leading-tight text-slate-900 dark:text-white">
        {t("quizCount", { count: total })}
      </h2>
      <ul className="space-y-2">
        {attempts.map((attempt) => (
          <li key={attempt.id}>
            <QuizAttemptRow
              attempt={attempt}
              details={[
                ...(attempt.timeSpent > 0 ? [formatTimeDelta(attempt.timeSpent)] : []),
                dateFormat.format(attempt.createdAt),
              ]}
              aside={attempt.game && <ExportPdfButton gameId={attempt.game.id} compact />}
            />
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={totalPages} hrefForPage={hrefForPage} />
    </div>
  );
}
