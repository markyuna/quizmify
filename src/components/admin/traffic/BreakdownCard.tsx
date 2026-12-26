"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { Card } from "@/components/ui/card";
import { TRAFFIC_NONE, type TrafficDimension, type TrafficFilters, type TrafficReport } from "@/lib/traffic/types";
import { cn } from "@/lib/utils";
import { countryFlag, formatMetric, rowLabel, type RowLabels } from "./format";

const COLLAPSED_ROWS = 8;

type Props = {
  dimensions: TrafficDimension[];
  report: TrafficReport;
  filters: TrafficFilters;
  labels: RowLabels;
  onToggleFilter: (dimension: TrafficDimension, key: string) => void;
};

/** Ranked list with one tab per dimension; clicking a row filters the page. */
export default function BreakdownCard({ dimensions, report, filters, labels, onToggleFilter }: Props) {
  const t = useTranslations("AdminTraffic");
  const locale = useLocale();
  const [selected, setSelected] = React.useState(dimensions[0]);
  const [expanded, setExpanded] = React.useState(false);

  const rows = report.dimensions[selected];
  const visibleRows = expanded ? rows : rows.slice(0, COLLAPSED_ROWS);
  const max = Math.max(1, ...rows.map((row) => row.visitors));

  return (
    <Card className="flex min-w-0 flex-col p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1">
          {dimensions.map((dimension) => (
            <button
              key={dimension}
              type="button"
              aria-pressed={dimension === selected}
              onClick={() => {
                setSelected(dimension);
                setExpanded(false);
              }}
              className={cn(
                "border-b-2 pb-1 text-sm font-semibold transition",
                dimension === selected
                  ? "border-violet-500 text-slate-900 dark:text-white"
                  : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              )}
            >
              {t(`dimensions.${dimension}`)}
            </button>
          ))}
        </div>
        <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{t("metrics.visitors")}</span>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t("noRows")}</p>
      ) : (
        <ul className={cn("space-y-1", expanded && "max-h-[26rem] overflow-y-auto")}>
          {visibleRows.map((row) => {
            const label = rowLabel(selected, row.key, locale, labels);
            const active = filters[selected] === row.key;
            const share = report.current.visitors ? row.visitors / report.current.visitors : 0;
            return (
              <li key={row.key}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleFilter(selected, row.key)}
                  title={t("rowTitle", { label, visitors: row.visitors, views: row.views })}
                  className={cn(
                    "group relative flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50",
                    active && "ring-2 ring-violet-500"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 rounded-r bg-violet-500/15 transition-colors group-hover:bg-violet-500/25 dark:bg-violet-400/20 dark:group-hover:bg-violet-400/30"
                    style={{ width: `${(row.visitors / max) * 100}%` }}
                  />
                  <span className="relative min-w-0 truncate text-slate-800 dark:text-slate-100">
                    {selected === "country" && (
                      <span aria-hidden="true" className="mr-2">
                        {row.key === TRAFFIC_NONE ? "🌐" : countryFlag(row.key)}
                      </span>
                    )}
                    {label}
                  </span>
                  <span className="relative shrink-0 tabular-nums">
                    <span className="mr-2 text-xs text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-slate-400">
                      {formatMetric("bounceRate", share, locale)}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatMetric("visitors", row.visitors, locale)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {rows.length > COLLAPSED_ROWS && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-3 self-start text-xs font-semibold text-violet-600 hover:underline dark:text-violet-300"
        >
          {expanded ? t("showLess") : t("showAll", { count: rows.length })}
        </button>
      )}
    </Card>
  );
}
