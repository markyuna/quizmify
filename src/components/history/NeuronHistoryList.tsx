import { getTranslations } from "next-intl/server";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import Pagination from "@/components/Pagination";
import type { NeuronTransactionType } from "@/generated/prisma/client";
import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";
import { MISTAKES_TOPIC } from "@/lib/share";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

// Every type must be listed: a new one without its label doesn't compile.
const TYPE_LABEL_KEY = {
  earn_quiz: "typeEarnQuiz",
  spend_unlock: "typeSpendUnlock",
  bonus_personality: "typeBonusPersonality",
  spend_morpion: "typeSpendMorpion",
  spend_akinator: "typeSpendAkinator",
  spend_crucigrama: "typeSpendCrucigrama",
  spend_peintre: "typeSpendPeintre",
  purchase: "typePurchase",
} satisfies Record<NeuronTransactionType, string>;

type NeuronHistoryListProps = {
  userId: string;
  /** The player's own time zone, once known. */
  timeZone: string | undefined;
  page: number;
  hrefForPage: (page: number) => string;
};

/** The player's Neuron ledger, newest first. */
export default async function NeuronHistoryList({
  userId,
  timeZone,
  page: requestedPage,
  hrefForPage,
}: NeuronHistoryListProps) {
  const [t, tDashboard, tPuzzle, locale, total] = await Promise.all([
    getTranslations("NeuronHistory"),
    getTranslations("Dashboard"),
    getTranslations("PuzzleDuJour"),
    getRequestLocale(),
    prisma.neuronTransaction.count({ where: { userId } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const rows = await prisma.neuronTransaction.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: { id: true, type: true, amount: true, gameKey: true, relatedGameId: true, createdAt: true },
  });

  // relatedGameId is plain text, not a relation: the quizzes need their own query.
  const relatedIds = [...new Set(rows.flatMap((row) => row.relatedGameId ?? []))];
  const relatedGames = relatedIds.length
    ? await prisma.game.findMany({ where: { id: { in: relatedIds }, userId }, select: { id: true, topic: true } })
    : [];
  const topicByGameId = new Map(relatedGames.map((game) => [game.id, game.topic]));

  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone });

  const source = (row: (typeof rows)[number]): string | null => {
    if (row.type === "spend_unlock") return row.gameKey === "puzzleDuJour" ? tPuzzle("title") : null;
    if (row.type !== "earn_quiz" || !row.relatedGameId) return null;
    const topic = topicByGameId.get(row.relatedGameId);
    if (!topic) return t("quizUnavailable");
    return t("fromQuiz", { topic: topic === MISTAKES_TOPIC ? tDashboard("practiceMistakes") : topic });
  };

  return (
    <section aria-labelledby="neuron-movements" className={cn("space-y-3 p-3 sm:p-4", DASHBOARD_CARD)}>
      <h2 id="neuron-movements" className="px-1 text-base font-bold leading-tight text-slate-900 dark:text-white">
        {t("movementsTitle")}
      </h2>
      {total === 0 && <p className="px-1 pb-1 text-sm text-slate-600 dark:text-slate-300">{t("empty")}</p>}
      <ul className="space-y-2">
        {rows.map((row) => {
          const isCredit = row.amount >= 0;
          const Icon = row.type === "bonus_personality" ? Sparkles : isCredit ? ArrowUpRight : ArrowDownRight;
          return (
            <li
              key={row.id}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-2 dark:border-white/10"
            >
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  isCredit
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-5 text-slate-900 dark:text-white">
                  {t(row.type === "purchase" && !isCredit ? "typePackReturn" : TYPE_LABEL_KEY[row.type])}
                </span>
                <span className="block text-xs leading-4 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                  {[dateFormat.format(row.createdAt), source(row)].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 pr-1 text-base font-black tabular-nums",
                  isCredit ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"
                )}
              >
                {isCredit ? "+" : "−"}
                {Math.abs(row.amount)}
              </span>
            </li>
          );
        })}
      </ul>
      {rows.some((row) => row.type === "earn_quiz") && (
        <p className="px-1 text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">{t("earnQuizNote")}</p>
      )}
      <Pagination page={page} totalPages={totalPages} hrefForPage={hrefForPage} />
    </section>
  );
}
