import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import ExportCsvLink from "@/components/admin/ExportCsvLink";
import RangeTabs from "@/components/admin/RangeTabs";
import { sourceName } from "@/components/admin/traffic/format";
import { Card } from "@/components/ui/card";
import { getAdminSession, requireAdminPage } from "@/lib/admin";
import {
  ACQUISITION_STEPS,
  getFunnelReport,
  UPGRADE_STEPS,
  type FunnelCounts,
  type FunnelReport,
  type FunnelRow,
  type FunnelStep,
} from "@/lib/adminStats/funnel";
import { getAdminTimeZone, parseAdminRange } from "@/lib/adminStats/range";
import { isShareCampaign } from "@/lib/share";
import { isMissingAdminTable } from "@/lib/traffic/report";
import { TRAFFIC_NONE } from "@/lib/traffic/types";

export async function generateMetadata(): Promise<Metadata> {
  // Otherwise the 404 non-admins get would carry this page's title.
  if (!(await getAdminSession())) return {};
  const t = await getTranslations("PageMeta");
  return { title: t("adminFunnel.title") };
}

const TABLE_STEPS: FunnelStep[] = [...ACQUISITION_STEPS, ...UPGRADE_STEPS];

export default async function AdminFunnelPage({ searchParams }: PageProps<"/admin/funnel">) {
  const session = await requireAdminPage();
  const range = parseAdminRange((await searchParams).range, "30d");
  const [t, locale, timeZone] = await Promise.all([
    getTranslations("AdminFunnel"),
    getLocale(),
    getAdminTimeZone(session.user.id),
  ]);

  let report: FunnelReport;
  try {
    report = await getFunnelReport(range, timeZone);
  } catch (error) {
    if (!isMissingAdminTable(error)) throw error;
    return (
      <Card className="p-10 text-center">
        <p className="font-semibold text-slate-900 dark:text-white">{t("tableMissingTitle")}</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t("tableMissingBody")}</p>
      </Card>
    );
  }

  const { total, recordingSince } = report;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <RangeTabs value={range} hrefFor={(value) => `/admin/funnel?range=${value}`} />
        <ExportCsvLink href={`/api/admin/export/funnel?range=${range}`} />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {recordingSince
            ? t("recordingSince", {
                date: new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone }).format(recordingSince),
              })
            : t("notRecordedYet")}
        </p>
      </div>

      {total.visitors === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">{t("empty")}</Card>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <StepsCard title={t("acquisitionTitle")} steps={ACQUISITION_STEPS} total={total} locale={locale} />
            <StepsCard
              title={t("upgradeTitle")}
              steps={["visitors", ...UPGRADE_STEPS]}
              total={total}
              locale={locale}
              footer={t("payments", { count: report.payments })}
            />
          </div>
          <RowsCard
            title={t("sourcesTitle")}
            column={t("source")}
            rows={report.sources}
            label={(key) => (key === TRAFFIC_NONE ? t("direct") : sourceName(key))}
          />
          <RowsCard
            title={t("campaignsTitle")}
            column={t("campaign")}
            rows={report.campaigns}
            label={(key) => (isShareCampaign(key) ? t(`shareLinks.${key}`) : key)}
            empty={t("noCampaigns")}
          />
        </>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">{t("methodNote")}</p>
    </div>
  );
}

async function StepsCard({
  title,
  steps,
  total,
  locale,
  footer,
}: {
  title: string;
  steps: readonly FunnelStep[];
  total: FunnelCounts;
  locale: string;
  footer?: string;
}) {
  const t = await getTranslations("AdminFunnel");
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });

  return (
    <Card className="p-5">
      <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
      <ol className="space-y-3">
        {steps.map((step) => {
          const share = total[step] / total.visitors;
          return (
            <li key={step}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-slate-800 dark:text-slate-100">{t(`steps.${step}`)}</span>
                <span className="shrink-0 tabular-nums">
                  <span className="mr-2 text-xs text-slate-500 dark:text-slate-400">{percent.format(share)}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{total[step]}</span>
                </span>
              </div>
              <div className="mt-1 h-2.5 rounded bg-slate-200/70 dark:bg-white/10" aria-hidden="true">
                <div
                  className="h-full rounded-r bg-violet-600 dark:bg-[#8b6cf0]"
                  // A step someone reached never looks empty.
                  style={{ width: `${share * 100}%`, minWidth: total[step] > 0 ? 3 : 0 }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      {footer && <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{footer}</p>}
    </Card>
  );
}

async function RowsCard({
  title,
  column,
  rows,
  label,
  empty,
}: {
  title: string;
  column: string;
  rows: FunnelRow[];
  label: (key: string) => string;
  empty?: string;
}) {
  const t = await getTranslations("AdminFunnel");

  return (
    <Card className="p-5">
      <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-4 text-sm text-slate-500 dark:text-slate-400">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                <th scope="col" className="py-2 pr-3 text-left font-medium">
                  {column}
                </th>
                {TABLE_STEPS.map((step) => (
                  <th key={step} scope="col" className="px-2 py-2 text-right font-medium">
                    {t(`shortSteps.${step}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b border-slate-100 last:border-0 dark:border-white/5">
                  <th
                    scope="row"
                    className="max-w-[14rem] truncate py-2 pr-3 text-left font-medium text-slate-800 dark:text-slate-100"
                  >
                    {label(row.key)}
                  </th>
                  {TABLE_STEPS.map((step) => (
                    <td
                      key={step}
                      className={
                        row[step] > 0
                          ? "px-2 py-2 text-right tabular-nums text-slate-900 dark:text-white"
                          : "px-2 py-2 text-right tabular-nums text-slate-400 dark:text-slate-500"
                      }
                    >
                      {row[step]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
