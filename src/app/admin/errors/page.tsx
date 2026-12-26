import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import RangeTabs from "@/components/admin/RangeTabs";
import { Card } from "@/components/ui/card";
import { getAdminSession, requireAdminPage } from "@/lib/admin";
import { getErrorRows, type AppErrorRow } from "@/lib/adminStats/errors";
import { getAdminTimeZone, parseAdminRange, rangePeriod, type AdminRange } from "@/lib/adminStats/range";
import { ERROR_RETENTION_DAYS } from "@/lib/errors/report";
import { isMissingAdminTable } from "@/lib/traffic/report";

export async function generateMetadata(): Promise<Metadata> {
  // Otherwise the 404 non-admins get would carry this page's title.
  if (!(await getAdminSession())) return {};
  const t = await getTranslations("PageMeta");
  return { title: t("adminErrors.title") };
}

/** Nothing older than ERROR_RETENTION_DAYS is kept. */
const RANGES: readonly AdminRange[] = ["7d", "30d", "90d"];

export default async function AdminErrorsPage({ searchParams }: PageProps<"/admin/errors">) {
  const session = await requireAdminPage();
  const requested = parseAdminRange((await searchParams).range, "7d");
  const range = RANGES.includes(requested) ? requested : "90d";
  const [t, locale, timeZone] = await Promise.all([
    getTranslations("AdminErrors"),
    getLocale(),
    getAdminTimeZone(session.user.id),
  ]);

  let errors: AppErrorRow[];
  try {
    errors = await getErrorRows(rangePeriod(range, timeZone));
  } catch (error) {
    if (!isMissingAdminTable(error)) throw error;
    return (
      <Card className="p-10 text-center">
        <p className="font-semibold text-slate-900 dark:text-white">{t("tableMissingTitle")}</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t("tableMissingBody")}</p>
      </Card>
    );
  }

  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone });

  return (
    <div className="space-y-5">
      <RangeTabs value={range} ranges={RANGES} hrefFor={(value) => `/admin/errors?range=${value}`} />

      {errors.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">{t("empty")}</Card>
      ) : (
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
            {t("title", { count: errors.length })}
          </h2>
          <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {errors.map((error) => (
              <li key={error.fingerprint} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 break-words font-medium text-slate-900 dark:text-white">{error.scope}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-white">
                    {t("times", { count: error.count })}
                  </span>
                </div>
                <p className="mt-1 break-words font-mono text-xs text-slate-600 dark:text-slate-300">
                  {error.name}: {error.message}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {[
                    t(`sources.${error.source}`),
                    t("lastSeen", { date: date.format(error.lastSeenAt) }),
                    t("firstSeen", { date: date.format(error.firstSeenAt) }),
                  ].join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">{t("methodNote", { days: ERROR_RETENTION_DAYS })}</p>
    </div>
  );
}
