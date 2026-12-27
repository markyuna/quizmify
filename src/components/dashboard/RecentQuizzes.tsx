import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, History } from "lucide-react";

import DashboardCard from "@/components/dashboard/DashboardCard";
import { loadSection } from "@/components/dashboard/loadSection";
import QuizAttemptRow from "@/components/QuizAttemptRow";
import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";

const RECENT_COUNT = 3;

/** The last few quizzes; /history has the rest. */
export default async function RecentQuizzes({ userId }: { userId: string }) {
  const [t, locale] = await Promise.all([getTranslations("Dashboard"), getRequestLocale()]);
  const attempts = await loadSection("recent quizzes", () =>
    prisma.attempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: RECENT_COUNT,
      select: {
        id: true,
        score: true,
        createdAt: true,
        correctAnswers: true,
        totalQuestions: true,
        game: { select: { id: true, topic: true } },
      },
    })
  );
  if (!attempts || attempts.length === 0) return null;

  const dateFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });

  return (
    <DashboardCard
      icon={History}
      iconClassName="text-emerald-500"
      title={t("recentQuizzes")}
      aside={
        <Link
          href="/history"
          className="group -my-1 inline-flex items-center gap-1 rounded-xl px-2 py-1.5 font-semibold text-violet-700 transition hover:bg-violet-100 active:scale-95 dark:text-violet-300 dark:hover:bg-violet-500/15"
        >
          {t("seeAll")}
          <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      }
    >
      <ul className="space-y-2">
        {attempts.map((attempt) => (
          <li key={attempt.id}>
            <QuizAttemptRow attempt={attempt} details={[dateFormat.format(attempt.createdAt)]} />
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
