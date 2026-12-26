"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import type { TrafficMetric, TrafficReport } from "@/lib/traffic/types";
import { axisTicks, formatBucket, formatMetric } from "./format";

const HEIGHT = 260;
const MARGIN = { top: 12, right: 16, bottom: 28, left: 48 };
const LABEL_WIDTH = 84;

type Dot = { x: number; y: number };

/** Consecutive points with a value: a null (no visits, future) breaks the line. */
function toRuns(values: Array<number | null>, x: (i: number) => number, y: (v: number) => number): Dot[][] {
  const runs: Dot[][] = [];
  let run: Dot[] = [];
  values.forEach((value, index) => {
    if (value === null) {
      if (run.length) runs.push(run);
      run = [];
    } else {
      run.push({ x: x(index), y: y(value) });
    }
  });
  if (run.length) runs.push(run);
  return runs;
}

const linePath = (run: Dot[]) => run.map((dot, i) => `${i ? "L" : "M"}${dot.x},${dot.y}`).join("");

export default function TrafficChart({ report, metric }: { report: TrafficReport; metric: TrafficMetric }) {
  const t = useTranslations("AdminTraffic");
  const locale = useLocale();
  const { series, unit } = report;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [active, setActive] = React.useState<number | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const current = series.map((point) => point.current?.[metric] ?? null);
  const previous = report.hasPrevious ? series.map((point) => point.previous?.[metric] ?? null) : [];
  const ticks = axisTicks(metric, Math.max(0, ...[...current, ...previous].map((value) => value ?? 0)));
  const top = ticks[ticks.length - 1];

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const x = (index: number) => MARGIN.left + (index / Math.max(1, series.length - 1)) * plotWidth;
  const y = (value: number) => MARGIN.top + plotHeight - (value / top) * plotHeight;
  const baseline = y(0);

  const labelEvery = Math.max(1, Math.ceil(series.length / Math.max(1, Math.floor(plotWidth / LABEL_WIDTH))));
  // Clamped: switching to a shorter range can leave an out-of-date index.
  const activeIndex = active === null ? null : Math.min(active, series.length - 1);

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left;
    const index = Math.round((offset / Math.max(1, plotWidth)) * (series.length - 1));
    setActive(Math.min(series.length - 1, Math.max(0, index)));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    setActive(Math.min(series.length - 1, Math.max(0, (activeIndex ?? series.length - 1) + step)));
  };

  return (
    <div className="[--series:#7c3aed] [--compare:#94a3b8] [--grid:#e7e7e7] [--surface:#ffffff] dark:[--series:#8b6cf0] dark:[--compare:#64748b] dark:[--grid:#26262b] dark:[--surface:#151517]">
      {report.hasPrevious && (
        <div className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded bg-[var(--series)]" />
            {t("currentPeriod")}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded bg-[var(--compare)]" />
            {t("previousPeriod")}
          </span>
        </div>
      )}

      <div ref={containerRef} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={t("chartLabel", { metric: t(`metrics.${metric}`) })}
            tabIndex={0}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            className="touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="var(--grid)"
                  shapeRendering="crispEdges"
                />
                <text
                  x={MARGIN.left - 10}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] tabular-nums dark:fill-slate-400"
                >
                  {formatMetric(metric, tick, locale)}
                </text>
              </g>
            ))}

            {series.map((point, index) =>
              index % labelEvery === 0 ? (
                <text
                  key={point.bucket}
                  x={x(index)}
                  y={HEIGHT - 8}
                  textAnchor={index === 0 ? "start" : index === series.length - 1 ? "end" : "middle"}
                  className="fill-slate-500 text-[11px] tabular-nums dark:fill-slate-400"
                >
                  {formatBucket(point.bucket, unit, locale)}
                </text>
              ) : null
            )}

            {(
              [
                ["compare", previous],
                ["series", current],
              ] as const
            ).map(([color, values]) =>
              toRuns([...values], x, y).map((run, index) => (
                <g key={`${color}-${index}`}>
                  {color === "series" && run.length > 1 && (
                    <path
                      d={`${linePath(run)}L${run[run.length - 1].x},${baseline}L${run[0].x},${baseline}Z`}
                      fill="var(--series)"
                      opacity={0.1}
                    />
                  )}
                  {run.length > 1 ? (
                    <path
                      d={linePath(run)}
                      fill="none"
                      stroke={`var(--${color})`}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  ) : (
                    <circle cx={run[0].x} cy={run[0].y} r={4} fill={`var(--${color})`} />
                  )}
                </g>
              ))
            )}

            {activeIndex !== null && (
              <g pointerEvents="none">
                <line
                  x1={x(activeIndex)}
                  x2={x(activeIndex)}
                  y1={MARGIN.top}
                  y2={baseline}
                  stroke="var(--compare)"
                  shapeRendering="crispEdges"
                />
                {(
                  [
                    ["compare", previous[activeIndex]],
                    ["series", current[activeIndex]],
                  ] as const
                ).map(([color, value]) =>
                  value === null || value === undefined ? null : (
                    <circle
                      key={color}
                      cx={x(activeIndex)}
                      cy={y(value)}
                      r={5}
                      fill={`var(--${color})`}
                      stroke="var(--surface)"
                      strokeWidth={2}
                    />
                  )
                )}
              </g>
            )}
          </svg>
        )}

        {activeIndex !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-white/10 dark:bg-slate-900"
            style={
              x(activeIndex) < width / 2
                ? { left: x(activeIndex) + 12 }
                : { right: width - x(activeIndex) + 12 }
            }
          >
            <p className="mb-1 text-slate-500 dark:text-slate-400">
              {formatBucket(series[activeIndex].bucket, unit, locale, true)}
            </p>
            <TooltipRow
              color="var(--series)"
              value={formatMetric(metric, current[activeIndex], locale)}
              label={t("currentPeriod")}
            />
            {report.hasPrevious && (
              <TooltipRow
                color="var(--compare)"
                value={formatMetric(metric, previous[activeIndex] ?? null, locale)}
                label={t("previousPeriod")}
              />
            )}
          </div>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
          {t("showTable")}
        </summary>
        <div className="mt-2 max-h-72 overflow-auto">
          <table className="w-full text-left text-xs tabular-nums text-slate-700 dark:text-slate-200">
            <thead className="text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-1 pr-4 font-medium">{t("date")}</th>
                <th className="py-1 pr-4 text-right font-medium">{t(`metrics.${metric}`)}</th>
                {report.hasPrevious && (
                  <th className="py-1 text-right font-medium">{t("previousPeriod")}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {series.map((point, index) => (
                <tr key={point.bucket} className="border-t border-slate-200/70 dark:border-white/5">
                  <td className="py-1 pr-4">{formatBucket(point.bucket, unit, locale, true)}</td>
                  <td className="py-1 pr-4 text-right">{formatMetric(metric, current[index], locale)}</td>
                  {report.hasPrevious && (
                    <td className="py-1 text-right">{formatMetric(metric, previous[index], locale)}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function TooltipRow({ color, value, label }: { color: string; value: string; label: string }) {
  return (
    <p className="flex items-center gap-2 py-0.5">
      <span className="h-0.5 w-3 shrink-0 rounded" style={{ background: color }} />
      <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
    </p>
  );
}
