"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDownRight, ArrowUpRight, Minus, X } from "lucide-react";

import ExportCsvLink from "@/components/admin/ExportCsvLink";
import { Card } from "@/components/ui/card";
import { parseTrafficQuery } from "@/lib/traffic/query";
import {
  TRAFFIC_DIMENSIONS,
  TRAFFIC_QUALITIES,
  TRAFFIC_RANGES,
  TRAFFIC_SEGMENTS,
  type TrafficDimension,
  type TrafficMetric,
  type TrafficQuality,
  type TrafficReport,
} from "@/lib/traffic/types";
import { cn } from "@/lib/utils";
import BreakdownCard from "./BreakdownCard";
import LivePanel from "./LivePanel";
import TrafficChart from "./TrafficChart";
import { formatMetric, LOWER_IS_BETTER, rowLabel, type RowLabels } from "./format";

const REFRESH_INTERVAL_MS = 60_000;

const METRICS: TrafficMetric[] = ["visitors", "visits", "pageviews", "bounceRate", "avgEngagedMs"];

const BREAKDOWNS: TrafficDimension[][] = [
  ["page", "entry", "exit"],
  ["source", "campaign"],
  ["country", "language"],
  ["device", "browser", "os"],
];

const QUALITY_COLORS: Record<TrafficQuality, string> = {
  human: "bg-violet-600 dark:bg-[#8b6cf0]",
  suspect: "bg-slate-400 dark:bg-slate-500",
  bot: "bg-slate-700 dark:bg-slate-300",
};

export default function TrafficDashboard() {
  const t = useTranslations("AdminTraffic");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [metric, setMetric] = React.useState<TrafficMetric>("visitors");

  // The URL is the state, so a filtered view survives a reload and can be
  // bookmarked.
  const { range, segment, filters } = parseTrafficQuery(new URLSearchParams(searchParams));

  const setParam = (name: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null) next.delete(name);
    else next.set(name, value);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  };
  const toggleFilter = (dimension: TrafficDimension, key: string) =>
    setParam(dimension, filters[dimension] === key ? null : key);

  const {
    data: report,
    error,
    isPlaceholderData,
  } = useQuery({
    queryKey: ["admin-traffic", range, segment, filters],
    queryFn: async () => {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const params = { range, segment, tz, ...filters };
      return (await axios.get<TrafficReport>("/api/admin/traffic", { params })).data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_INTERVAL_MS,
    retry: false,
  });

  const labels: RowLabels = {
    direct: t("direct"),
    unknown: t("unknown"),
    devices: {
      desktop: t("devices.desktop"),
      mobile: t("devices.mobile"),
      tablet: t("devices.tablet"),
      other: t("devices.other"),
    },
  };
  const activeFilters = TRAFFIC_DIMENSIONS.flatMap((dimension) => {
    const value = filters[dimension];
    return value === undefined ? [] : [{ dimension, value }];
  });

  if (error && !report) {
    const missingTable = axios.isAxiosError(error) && error.response?.data?.error === "TABLE_MISSING";
    return (
      <Card className="p-10 text-center">
        <p className="font-semibold text-slate-900 dark:text-white">
          {missingTable ? t("tableMissingTitle") : t("errorTitle")}
        </p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {missingTable ? t("tableMissingBody") : t("errorBody")}
        </p>
      </Card>
    );
  }

  const qualityTotal = report ? TRAFFIC_QUALITIES.reduce((sum, name) => sum + report.quality[name], 0) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label={t("rangeLabel")}
          value={range}
          options={TRAFFIC_RANGES.map((value) => ({ value, label: t(`ranges.${value}`) }))}
          onChange={(value) => setParam("range", value)}
        />
        <SegmentedControl
          label={t("segmentLabel")}
          value={segment}
          options={TRAFFIC_SEGMENTS.map((value) => ({
            value,
            label: t(`segments.${value}`),
            hint: t(`segmentHints.${value}`),
            count: report ? (value === "all" ? qualityTotal : report.quality[value]) : undefined,
          }))}
          onChange={(value) => setParam("segment", value)}
        />
        <ExportCsvLink href={`/api/admin/export/traffic?${searchParams}`} />
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilters.map(({ dimension, value }) => (
            <button
              key={dimension}
              type="button"
              onClick={() => setParam(dimension, null)}
              aria-label={t("removeFilter", { name: t(`dimensions.${dimension}`) })}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-violet-300 bg-violet-50 px-3 py-1 text-xs text-violet-900 transition hover:bg-violet-100 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-100 dark:hover:bg-violet-500/25"
            >
              <span className="opacity-70">{t(`dimensions.${dimension}`)}</span>
              <span className="truncate font-semibold">{rowLabel(dimension, value, locale, labels)}</span>
              <X className="h-3.5 w-3.5 shrink-0" />
            </button>
          ))}
        </div>
      )}

      <LivePanel segment={segment} labels={labels} />

      {!report ? (
        <div className="h-[640px] animate-pulse rounded-2xl bg-slate-200/60 motion-reduce:animate-none dark:bg-white/5" />
      ) : (
        <div className={cn("space-y-5 transition-opacity", isPlaceholderData && "opacity-50")}>
          <Card className="overflow-hidden">
            <div className="grid grid-cols-2 border-b border-slate-200/80 sm:grid-cols-3 lg:grid-cols-5 dark:border-white/10">
              {METRICS.map((name) => (
                <MetricTile
                  key={name}
                  metric={name}
                  report={report}
                  selected={name === metric}
                  onSelect={() => setMetric(name)}
                />
              ))}
            </div>
            <div className="p-5">
              {report.current.visits === 0 && !report.hasPrevious ? (
                <p className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">{t("empty")}</p>
              ) : (
                <TrafficChart report={report} metric={metric} />
              )}
            </div>
          </Card>

          {qualityTotal > 0 && (
            <Card className="p-5">
              <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{t("qualityTitle")}</p>
              <div
                className="flex h-2 gap-0.5 overflow-hidden rounded-full"
                role="img"
                aria-label={TRAFFIC_QUALITIES.map((name) => `${t(`segments.${name}`)}: ${report.quality[name]}`).join(", ")}
              >
                {TRAFFIC_QUALITIES.filter((name) => report.quality[name] > 0).map((name) => (
                  <span key={name} className={QUALITY_COLORS[name]} style={{ flexGrow: report.quality[name] }} />
                ))}
              </div>
              <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                {TRAFFIC_QUALITIES.map((name) => (
                  <li key={name} className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-100">
                      <span className={cn("h-2.5 w-2.5 rounded-sm", QUALITY_COLORS[name])} />
                      {t(`segments.${name}`)}
                      <span className="font-semibold">
                        {formatMetric("bounceRate", report.quality[name] / qualityTotal, locale)}
                      </span>
                    </span>
                    <span className="mt-1 block">{t(`segmentHints.${name}`)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            {BREAKDOWNS.map((dimensions) => (
              <BreakdownCard
                key={dimensions[0]}
                dimensions={dimensions}
                report={report}
                filters={filters}
                labels={labels}
                onToggleFilter={toggleFilter}
              />
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">{t("methodNote")}</p>
        </div>
      )}
    </div>
  );
}

function MetricTile({
  metric,
  report,
  selected,
  onSelect,
}: {
  metric: TrafficMetric;
  report: TrafficReport;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("AdminTraffic");
  const locale = useLocale();
  const current = report.current[metric];
  const previous = report.previous[metric];

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      title={t(`metricHints.${metric}`)}
      className={cn(
        "border-b-2 p-5 text-left outline-none transition focus-visible:bg-slate-100 dark:focus-visible:bg-white/10",
        selected
          ? "border-violet-500 bg-violet-500/5"
          : "border-transparent hover:bg-slate-50 dark:hover:bg-white/5"
      )}
    >
      <span className="block text-xs text-slate-500 dark:text-slate-400">{t(`metrics.${metric}`)}</span>
      <span className="mt-1 block text-2xl font-semibold text-slate-900 dark:text-white">
        {formatMetric(metric, current, locale)}
      </span>
      <Delta metric={metric} current={current} previous={previous} />
    </button>
  );
}

function Delta({
  metric,
  current,
  previous,
}: {
  metric: TrafficMetric;
  current: number | null;
  previous: number | null;
}) {
  const t = useTranslations("AdminTraffic");
  const locale = useLocale();

  // A rate moves in points (40% -> 50% is +10 pts), everything else in
  // percent -- which has no meaning from a previous value of 0.
  const isRate = metric === "bounceRate";
  if (current === null || previous === null || (previous === 0 && !isRate)) {
    return <span className="mt-1 block text-xs text-slate-400 dark:text-slate-500">{t("noComparison")}</span>;
  }

  const change = isRate ? current - previous : (current - previous) / previous;
  const rounded = Math.round(change * 100);
  const improved = LOWER_IS_BETTER.has(metric) ? rounded < 0 : rounded > 0;
  const Icon = rounded === 0 ? Minus : rounded > 0 ? ArrowUpRight : ArrowDownRight;
  const amount = new Intl.NumberFormat(locale, { signDisplay: "exceptZero" }).format(rounded);

  return (
    <span
      className={cn(
        "mt-1 flex items-center gap-1 text-xs font-medium",
        rounded === 0
          ? "text-slate-500 dark:text-slate-400"
          : improved
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-rose-700 dark:text-rose-400"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {isRate ? t("points", { amount }) : `${amount}%`}
    </span>
  );
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string; hint?: string; count?: number }>;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex max-w-full overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1 dark:border-white/10 dark:bg-white/5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          title={option.hint}
          onClick={() => onChange(option.value)}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-violet-500/50",
            option.value === value
              ? "bg-violet-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
          )}
        >
          {option.label}
          {option.count !== undefined && <span className="ml-1.5 font-normal opacity-75">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
