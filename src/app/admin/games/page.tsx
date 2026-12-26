import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import RangeTabs from "@/components/admin/RangeTabs";
import { Card } from "@/components/ui/card";
import { getAdminSession, requireAdminPage } from "@/lib/admin";
import type { GameKind } from "@/lib/adminStats/activity";
import { getGameStats } from "@/lib/adminStats/games";
import { getAdminTimeZone, parseAdminRange, type AdminRange } from "@/lib/adminStats/range";
import { getGameByKey } from "@/lib/games/allGames";

export async function generateMetadata(): Promise<Metadata> {
  // Otherwise the 404 non-admins get would carry this page's title.
  if (!(await getAdminSession())) return {};
  const t = await getTranslations("PageMeta");
  return { title: t("adminGames.title") };
}

export default async function AdminGamesPage({ searchParams }: PageProps<"/admin/games">) {
  const session = await requireAdminPage();
  const params = await searchParams;
  const range = parseAdminRange(params.range, "90d");
  const includeAdmins = params.mine === "1";
  const href = (nextRange: AdminRange, mine: boolean) =>
    `/admin/games?range=${nextRange}${mine ? "&mine=1" : ""}`;

  const [t, tAll, locale, timeZone] = await Promise.all([
    getTranslations("AdminGames"),
    getTranslations(),
    getLocale(),
    getAdminTimeZone(session.user.id),
  ]);
  const games = await getGameStats({ range, timeZone, includeAdmins });

  const max = Math.max(1, ...games.map((game) => game.started));
  const total = games.reduce((sum, game) => sum + game.started, 0);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone });

  const gameName = (kind: GameKind) => {
    switch (kind) {
      case "quiz":
      case "guest-quiz":
      case "mistakes":
      case "daily-challenge":
        return t(`kinds.${kind}`);
      default: {
        const game = getGameByKey(kind);
        return game ? tAll(`${game.i18nNamespace}.${game.i18nKey}`) : kind;
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <RangeTabs value={range} hrefFor={(value) => href(value, includeAdmins)} />
        <Link
          href={href(range, !includeAdmins)}
          replace
          scroll={false}
          className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
        >
          {includeAdmins ? t("excludeMine") : t("includeMine")}
        </Link>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{t("title", { count: total })}</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-violet-600 dark:bg-[#8b6cf0]" />
              {t("finished")}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-400 dark:bg-slate-500" />
              {t("unfinished")}
            </li>
          </ul>
        </div>

        <ul className="divide-y divide-slate-100 dark:divide-white/5">
          {games.map((game) => {
            // Kinds only saved once finished have no unfinished part.
            const finished = game.finished ?? game.started;
            return (
              <li key={game.kind} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-100">{gameName(game.kind)}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-white">
                    {game.started}
                  </span>
                </div>
                {game.started > 0 && (
                  <div
                    className="mt-1.5 flex h-2.5 gap-0.5"
                    style={{ width: `${(game.started / max) * 100}%`, minWidth: 6 }}
                    aria-hidden="true"
                  >
                    {finished > 0 && (
                      <span className="rounded-sm bg-violet-600 dark:bg-[#8b6cf0]" style={{ flexGrow: finished }} />
                    )}
                    {game.started > finished && (
                      <span
                        className="rounded-sm bg-slate-400 dark:bg-slate-500"
                        style={{ flexGrow: game.started - finished }}
                      />
                    )}
                  </div>
                )}
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {game.lastPlayedAt === null
                    ? t("neverPlayed")
                    : [
                        t("players", { count: game.players }),
                        game.finished === null
                          ? t("onlyFinished")
                          : t("finishedShare", {
                              finished: game.finished,
                              percent: percent.format(game.finished / game.started),
                            }),
                        t("lastPlayed", { date: date.format(game.lastPlayedAt) }),
                      ].join(" · ")}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>

      <p className="text-xs text-slate-500 dark:text-slate-400">{t("methodNote")}</p>
    </div>
  );
}
