"use client";

import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";

import { Card } from "@/components/ui/card";
import type { TrafficLive, TrafficSegment } from "@/lib/traffic/types";
import { countryFlag, rowLabel, type RowLabels } from "./format";

const POLL_INTERVAL_MS = 15_000;

/** "Online now". Polls only while the tab is visible (React Query default). */
export default function LivePanel({ segment, labels }: { segment: TrafficSegment; labels: RowLabels }) {
  const t = useTranslations("AdminTraffic");
  const locale = useLocale();

  const { data } = useQuery({
    queryKey: ["admin-traffic-live", segment],
    queryFn: async () => (await axios.get<TrafficLive>("/api/admin/traffic/live", { params: { segment } })).data,
    refetchInterval: POLL_INTERVAL_MS,
    retry: false,
  });

  const perMinute = data?.perMinute ?? Array<number>(30).fill(0);
  const max = Math.max(1, ...perMinute);

  return (
    <Card className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr] lg:items-center lg:gap-8">
      <div className="flex items-center gap-4">
        <span className="relative flex h-3 w-3" aria-hidden="true">
          {!!data?.visitors && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
          )}
          <span
            className={
              data?.visitors
                ? "relative inline-flex h-3 w-3 rounded-full bg-emerald-500"
                : "relative inline-flex h-3 w-3 rounded-full bg-slate-400 dark:bg-slate-600"
            }
          />
        </span>
        <div>
          <p className="text-4xl font-semibold leading-none text-slate-900 dark:text-white">
            {data?.visitors ?? "–"}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t("onlineNow")}</p>
        </div>
      </div>

      <div className="min-w-0">
        <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{t("last30Minutes")}</p>
        <div
          role="img"
          aria-label={t("last30MinutesTotal", { count: perMinute.reduce((sum, value) => sum + value, 0) })}
          className="flex h-10 items-end gap-0.5 border-b border-slate-200 dark:border-white/10"
        >
          {perMinute.map((value, index) => (
            <span
              key={index}
              title={t("minuteTitle", { minutes: 29 - index, count: value })}
              className="flex h-full flex-1 items-end"
            >
              <span
                className="w-full rounded-t-sm bg-violet-600 dark:bg-[#8b6cf0]"
                style={{ height: `${(value / max) * 100}%` }}
              />
            </span>
          ))}
        </div>
      </div>

      <LiveList
        title={t("activePages")}
        empty={t("nobodyOnline")}
        items={data?.pages.map((row) => ({ key: row.path, label: row.path, visitors: row.visitors }))}
      />
      <LiveList
        title={t("dimensions.country")}
        empty={t("nobodyOnline")}
        items={data?.countries.map((row) => ({
          key: row.country,
          label: `${countryFlag(row.country)} ${rowLabel("country", row.country, locale, labels)}`,
          visitors: row.visitors,
        }))}
      />
    </Card>
  );
}

function LiveList({
  title,
  empty,
  items,
}: {
  title: string;
  empty: string;
  items: Array<{ key: string; label: string; visitors: number }> | undefined;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">{title}</p>
      {items?.length ? (
        <ul className="space-y-0.5 text-sm">
          {items.slice(0, 3).map((item) => (
            <li key={item.key} className="flex justify-between gap-3">
              <span className="truncate text-slate-800 dark:text-slate-100">{item.label}</span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{item.visitors}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400 dark:text-slate-500">{empty}</p>
      )}
    </div>
  );
}
