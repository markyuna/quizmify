import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import ExportCsvLink from "@/components/admin/ExportCsvLink";
import { Card } from "@/components/ui/card";
import { getAdminSession, requireAdminPage } from "@/lib/admin";
import { getAdminTimeZone } from "@/lib/adminStats/range";
import { getUserStats, RETENTION_MIN_ACCOUNTS, type UserStats } from "@/lib/adminStats/users";

export async function generateMetadata(): Promise<Metadata> {
  // Otherwise the 404 non-admins get would carry this page's title.
  if (!(await getAdminSession())) return {};
  const t = await getTranslations("PageMeta");
  return { title: t("adminUsers.title") };
}

const TILES = ["accounts", "signups30d", "active7d", "active30d", "paid"] as const;

export default async function AdminUsersPage() {
  const session = await requireAdminPage();
  const [t, locale, timeZone] = await Promise.all([
    getTranslations("AdminUsers"),
    getLocale(),
    getAdminTimeZone(session.user.id),
  ]);
  const stats = await getUserStats(timeZone);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });

  return (
    <div className="space-y-5">
      <Card className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {TILES.map((tile) => (
          <div key={tile} className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t(`tiles.${tile}`)}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{stats[tile]}</p>
          </div>
        ))}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <WeeksCard title={t("weeklyActive")} weeks={stats.weeks} metric="active" locale={locale} />
        <WeeksCard title={t("weeklySignups")} weeks={stats.weeks} metric="signups" locale={locale} />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{t("retentionTitle")}</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t("retentionHint")}</p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          {stats.retention.map(({ day, eligible, returned }) => (
            <div key={day}>
              <dt className="text-xs text-slate-500 dark:text-slate-400">{t("retentionDay", { count: day })}</dt>
              <dd className="mt-1">
                {eligible >= RETENTION_MIN_ACCOUNTS ? (
                  <>
                    <span className="text-2xl font-semibold text-slate-900 dark:text-white">
                      {percent.format(returned / eligible)}
                    </span>
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                      {t("retentionOf", { returned, eligible })}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    {t("retentionTooFew", { eligible, needed: RETENTION_MIN_ACCOUNTS })}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{t("listTitle")}</h2>
          <ExportCsvLink href="/api/admin/export/users" />
        </div>
        {stats.users.length === 0 ? (
          <p className="py-4 text-sm text-slate-500 dark:text-slate-400">{t("empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-left text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th scope="col" className="py-2 pr-3 font-medium">{t("columns.name")}</th>
                  <th scope="col" className="px-2 py-2 font-medium">{t("columns.createdAt")}</th>
                  <th scope="col" className="px-2 py-2 font-medium">{t("columns.lastActiveAt")}</th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">{t("columns.games")}</th>
                  <th scope="col" className="py-2 pl-4 font-medium">{t("columns.plan")}</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-200">
                {stats.users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 last:border-0 dark:border-white/5">
                    <th
                      scope="row"
                      className="max-w-[14rem] truncate py-2 pr-3 text-left font-medium text-slate-900 dark:text-white"
                    >
                      {user.name?.trim() || t("noName")}
                    </th>
                    <td className="whitespace-nowrap px-2 py-2">{date.format(user.createdAt)}</td>
                    <td className="whitespace-nowrap px-2 py-2">
                      {user.lastActiveAt ? date.format(user.lastActiveAt) : t("never")}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">{user.games}</td>
                    <td className="whitespace-nowrap py-2 pl-4">{t(`plans.${user.plan}`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {stats.accounts > stats.users.length && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {t("listTruncated", { shown: stats.users.length, total: stats.accounts })}
          </p>
        )}
      </Card>

      <p className="text-xs text-slate-500 dark:text-slate-400">{t("methodNote")}</p>
    </div>
  );
}

/** One bar per week, each labelled with its value (so no axis or tooltip). */
async function WeeksCard({
  title,
  weeks,
  metric,
  locale,
}: {
  title: string;
  weeks: UserStats["weeks"];
  metric: "active" | "signups";
  locale: string;
}) {
  const t = await getTranslations("AdminUsers");
  const max = Math.max(1, ...weeks.map((week) => week[metric]));
  // `week` is a calendar date, so it's read and printed as UTC.
  const format = new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric", timeZone: "UTC" });

  return (
    <Card className="min-w-0 p-5">
      <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
      <ol className="flex gap-1 sm:gap-1.5">
        {weeks.map((week, index) => {
          const label = format.format(new Date(`${week.week}T00:00:00Z`));
          return (
            <li key={week.week} title={t("weekTitle", { date: label, count: week[metric] })} className="min-w-0 flex-1">
              <div className="flex h-32 flex-col items-center justify-end border-b border-slate-200 dark:border-white/15">
                <span
                  className={
                    week[metric] > 0
                      ? "text-xs tabular-nums text-slate-700 dark:text-slate-200"
                      : "text-xs tabular-nums text-slate-400 dark:text-slate-500"
                  }
                >
                  {week[metric]}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-1 w-full max-w-6 rounded-t bg-violet-600 dark:bg-[#8b6cf0]"
                  style={{ height: `${(week[metric] / max) * 80}%` }}
                />
              </div>
              {/* Every other label, counting back from the current week. */}
              <span
                className={`mt-1 block whitespace-nowrap text-center text-[10px] text-slate-500 dark:text-slate-400 ${
                  (weeks.length - 1 - index) % 2 ? "invisible" : ""
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
