import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";

import { rowLabel, sourceName, type RowLabels } from "@/components/admin/traffic/format";
import { getRequestLocale } from "@/i18n/get-locale";
import type { Locale } from "@/i18n/locales";
import { getAdminSession } from "@/lib/admin";
import { toCsv, type CsvValue } from "@/lib/adminStats/csv";
import {
  ACQUISITION_STEPS,
  getFunnelReport,
  UPGRADE_STEPS,
  type FunnelRow,
  type FunnelStep,
} from "@/lib/adminStats/funnel";
import { gameName } from "@/lib/adminStats/gameNames";
import { getGameStats } from "@/lib/adminStats/games";
import { getAdminTimeZone, parseAdminRange, rangePeriod } from "@/lib/adminStats/range";
import { getUserStats } from "@/lib/adminStats/users";
import { isShareCampaign } from "@/lib/share";
import { parseTrafficQuery } from "@/lib/traffic/query";
import { getTrafficReport, isMissingAdminTable } from "@/lib/traffic/report";
import { TRAFFIC_DIMENSIONS, TRAFFIC_NONE, type TrafficTotals } from "@/lib/traffic/types";

type Context = { params: URLSearchParams; timeZone: string; locale: Locale };
type Sheet = { name: string; rows: CsvValue[][] };

/** "2026-12-27 18:05" in the admin's timezone, which spreadsheets read as a date. */
function dateTime(date: Date | null, timeZone: string): string | null {
  if (!date) return null;
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone }).format(date);
}

const round = (value: number | null, digits: number) => (value === null ? null : Number(value.toFixed(digits)));

/** The days first, then every breakdown, told apart by the first column. */
async function trafficSheet({ params, timeZone, locale }: Context): Promise<Sheet> {
  const t = await getTranslations("AdminTraffic");
  const report = await getTrafficReport({ ...parseTrafficQuery(params), timeZone });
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
  const totals = (row: TrafficTotals): CsvValue[] => [
    row.visitors,
    row.pageviews,
    row.visits,
    round(row.bounceRate, 3),
    round(row.avgEngagedMs === null ? null : row.avgEngagedMs / 1000, 0),
  ];

  return {
    name: `traffic-${report.range}`,
    rows: [
      [
        t("csv.type"),
        t("csv.value"),
        t("metrics.visitors"),
        t("metrics.pageviews"),
        t("metrics.visits"),
        t("metrics.bounceRate"),
        t("csv.engagedSeconds"),
      ],
      [t("csv.total"), t(`ranges.${report.range}`), ...totals(report.current)],
      ...report.series.flatMap(({ bucket, current }) =>
        current ? [[t("csv.date"), bucket.replace("T", " "), ...totals(current)]] : []
      ),
      ...TRAFFIC_DIMENSIONS.flatMap((dimension) =>
        report.dimensions[dimension].map((row): CsvValue[] => [
          t(`dimensions.${dimension}`),
          rowLabel(dimension, row.key, locale, labels),
          row.visitors,
          row.views,
          null,
          null,
          null,
        ])
      ),
    ],
  };
}

async function funnelSheet({ params, timeZone }: Context): Promise<Sheet> {
  const t = await getTranslations("AdminFunnel");
  const range = parseAdminRange(params.get("range") ?? undefined, "30d");
  const report = await getFunnelReport(range, timeZone);
  const steps: FunnelStep[] = [...ACQUISITION_STEPS, ...UPGRADE_STEPS];
  const line = (type: string, label: string, row: Omit<FunnelRow, "key">): CsvValue[] => [
    type,
    label,
    ...steps.map((step) => row[step]),
  ];

  return {
    name: `funnel-${range}`,
    rows: [
      [t("csvType"), t("csvValue"), ...steps.map((step) => t(`shortSteps.${step}`))],
      line(t("csvTotal"), "", report.total),
      ...report.sources.map((row) =>
        line(t("source"), row.key === TRAFFIC_NONE ? t("direct") : sourceName(row.key), row)
      ),
      ...report.campaigns.map((row) => line(t("campaign"), isShareCampaign(row.key) ? t(`shareLinks.${row.key}`) : row.key, row)),
    ],
  };
}

async function gamesSheet({ params, timeZone }: Context): Promise<Sheet> {
  const [t, tAll] = await Promise.all([getTranslations("AdminGames"), getTranslations()]);
  const range = parseAdminRange(params.get("range") ?? undefined, "90d");
  const games = await getGameStats({
    period: rangePeriod(range, timeZone),
    includeAdmins: params.get("mine") === "1",
  });

  return {
    name: `games-${range}`,
    rows: [
      [t("csv.game"), t("csv.started"), t("finished"), t("csv.players"), t("csv.lastPlayed")],
      ...games.map((game): CsvValue[] => [
        gameName(game.kind, tAll),
        game.started,
        // Empty where unfinished games aren't recorded, rather than a made-up 100%.
        game.finished,
        game.players,
        dateTime(game.lastPlayedAt, timeZone),
      ]),
    ],
  };
}

async function usersSheet({ timeZone }: Context): Promise<Sheet> {
  const t = await getTranslations("AdminUsers");
  const { users } = await getUserStats(timeZone, Infinity);

  return {
    name: "users",
    rows: [
      [t("columns.name"), t("columns.createdAt"), t("columns.lastActiveAt"), t("columns.games"), t("columns.plan")],
      ...users.map((user): CsvValue[] => [
        user.name?.trim() || t("noName"),
        dateTime(user.createdAt, timeZone),
        dateTime(user.lastActiveAt, timeZone),
        user.games,
        t(`plans.${user.plan}`),
      ]),
    ],
  };
}

const SHEETS = new Map([
  ["traffic", trafficSheet],
  ["funnel", funnelSheet],
  ["games", gamesSheet],
  ["users", usersSheet],
]);

/** The report shown on each admin page, with the same filters, as a CSV file. */
export async function GET(req: Request, { params }: RouteContext<"/api/admin/export/[report]">) {
  const session = await getAdminSession();
  const build = SHEETS.get((await params).report);
  if (!session || !build) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const [timeZone, locale] = await Promise.all([getAdminTimeZone(session.user.id), getRequestLocale()]);
  let sheet: Sheet;
  try {
    sheet = await build({ params: new URL(req.url).searchParams, timeZone, locale });
  } catch (error) {
    if (!isMissingAdminTable(error)) throw error;
    return NextResponse.json({ error: "TABLE_MISSING" }, { status: 503 });
  }

  const day = new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date());
  return new Response(toCsv(sheet.rows, locale), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="quizmify-${sheet.name}-${day}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
