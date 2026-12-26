/** Contract between /api/admin/traffic* and the dashboard. Client-safe. */

export const TRAFFIC_RANGES = ["today", "7d", "30d", "90d", "12m"] as const;
export type TrafficRange = (typeof TRAFFIC_RANGES)[number];

/**
 * - human: interacted with at least one page that day.
 * - suspect: ordinary browser, but no interaction at all -- mostly scrapers,
 *   plus the odd real visitor who left without touching anything.
 * - bot: declared or automated browser.
 */
export const TRAFFIC_QUALITIES = ["human", "suspect", "bot"] as const;
export type TrafficQuality = (typeof TRAFFIC_QUALITIES)[number];

export const TRAFFIC_SEGMENTS = [...TRAFFIC_QUALITIES, "all"] as const;
export type TrafficSegment = (typeof TRAFFIC_SEGMENTS)[number];

export const TRAFFIC_DIMENSIONS = [
  "page",
  "entry",
  "exit",
  "source",
  "campaign",
  "country",
  "language",
  "device",
  "browser",
  "os",
] as const;
export type TrafficDimension = (typeof TRAFFIC_DIMENSIONS)[number];

/** Row key (and filter value) for a missing value: direct traffic, unknown country... */
export const TRAFFIC_NONE = "(none)";

export type TrafficFilters = Partial<Record<TrafficDimension, string>>;

export type TrafficTotals = {
  visitors: number;
  visits: number;
  pageviews: number;
  /** 0-1, null without visits. */
  bounceRate: number | null;
  /** Average engaged time per visit, null without visits. */
  avgEngagedMs: number | null;
};

export type TrafficMetric = keyof TrafficTotals;

export type TrafficPoint = {
  /** Local wall-clock start of the bucket, "YYYY-MM-DDTHH:mm" (no offset). */
  bucket: string;
  /** Both null for buckets still in the future ("today" lists all 24 hours). */
  current: TrafficTotals | null;
  /** Same position in the previous period. */
  previous: TrafficTotals | null;
};

export type TrafficRow = { key: string; visitors: number; views: number };

export type TrafficReport = {
  range: TrafficRange;
  unit: "hour" | "day" | "month";
  current: TrafficTotals;
  previous: TrafficTotals;
  /** Whether anything at all was recorded in the previous period. */
  hasPrevious: boolean;
  quality: Record<TrafficQuality, number>;
  series: TrafficPoint[];
  dimensions: Record<TrafficDimension, TrafficRow[]>;
};

export type TrafficLive = {
  visitors: number;
  pages: Array<{ path: string; visitors: number }>;
  countries: Array<{ country: string; visitors: number }>;
  /** Page views per minute, oldest first, last 30 minutes. */
  perMinute: number[];
};
