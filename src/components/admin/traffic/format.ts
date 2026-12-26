import { TRAFFIC_NONE, type TrafficDimension, type TrafficMetric } from "@/lib/traffic/types";

/** Metrics where a rise is bad news. */
export const LOWER_IS_BETTER: ReadonlySet<TrafficMetric> = new Set(["bounceRate"]);

export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return seconds % 60 ? `${minutes}m ${seconds % 60}s` : `${minutes}m`;
  return minutes % 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes / 60}h`;
}

export function formatMetric(metric: TrafficMetric, value: number | null, locale: string): string {
  if (value === null) return "–";
  if (metric === "avgEngagedMs") return formatDuration(value);
  if (metric === "bounceRate") {
    return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value);
  }
  return new Intl.NumberFormat(locale, value >= 10_000 ? { notation: "compact", maximumFractionDigits: 1 } : {}).format(
    value
  );
}

/** Buckets are wall-clock strings, so they're read and printed as UTC. */
export function formatBucket(bucket: string, unit: "hour" | "day" | "month", locale: string, long = false): string {
  const options: Intl.DateTimeFormatOptions =
    unit === "hour"
      ? { hour: "2-digit", minute: "2-digit" }
      : unit === "day"
        ? { day: "numeric", month: "short", ...(long && { weekday: "short" }) }
        : { month: "short", year: long ? "numeric" : "2-digit" };
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${bucket}:00Z`));
}

const SOURCE_NAMES: Record<string, string> = {
  bing: "Bing",
  chatgpt: "ChatGPT",
  claude: "Claude",
  copilot: "Copilot",
  duckduckgo: "DuckDuckGo",
  ecosia: "Ecosia",
  facebook: "Facebook",
  gemini: "Gemini",
  gmail: "Gmail",
  google: "Google",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  perplexity: "Perplexity",
  pinterest: "Pinterest",
  qwant: "Qwant",
  reddit: "Reddit",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  x: "X",
  yahoo: "Yahoo",
  youtube: "YouTube",
};

export function sourceName(key: string): string {
  return SOURCE_NAMES[key] ?? key;
}

function displayName(type: "region" | "language", code: string, locale: string): string {
  try {
    const name = new Intl.DisplayNames([locale], { type }).of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  } catch {
    return code;
  }
}

export function countryFlag(code: string): string {
  return /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...[...code].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65))
    : "🌐";
}

export type RowLabels = {
  direct: string;
  unknown: string;
  devices: Record<string, string>;
};

/** Human label for a breakdown row; also used on the active-filter chips. */
export function rowLabel(dimension: TrafficDimension, key: string, locale: string, labels: RowLabels): string {
  if (key === TRAFFIC_NONE) return dimension === "source" ? labels.direct : labels.unknown;
  switch (dimension) {
    case "source":
      return sourceName(key);
    case "country":
      return displayName("region", key, locale);
    case "language":
      return displayName("language", key, locale);
    case "device":
      return labels.devices[key] ?? key;
    default:
      return key;
  }
}

/** Evenly spaced, round axis values from 0 up to at least `max`. */
export function axisTicks(metric: TrafficMetric, max: number): number[] {
  if (metric === "bounceRate") return [0, 0.25, 0.5, 0.75, 1];

  let step: number;
  if (metric === "avgEngagedMs") {
    const steps = [5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200].map((s) => s * 1000);
    step = steps.find((candidate) => candidate * 4 >= max) ?? Math.ceil(max / 4 / 3_600_000) * 3_600_000;
  } else {
    const rough = Math.max(max / 4, 1);
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    step = [1, 2, 5, 10].map((n) => n * magnitude).find((candidate) => candidate >= rough) ?? rough;
  }

  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
