import { z } from "zod";

import {
  TRAFFIC_DIMENSIONS,
  TRAFFIC_RANGES,
  TRAFFIC_SEGMENTS,
  type TrafficFilters,
} from "./types";

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

// Region/City or UTC only: Intl also accepts "+02:00"-style offsets, whose
// sign Postgres reads the other way round.
export const timeZoneSchema = z
  .string()
  .regex(/^[A-Za-z][\w+-]*(\/[\w+-]+)*$/)
  .refine(isValidTimeZone)
  .catch("UTC");

const querySchema = z.object({
  range: z.enum(TRAFFIC_RANGES).catch("7d"),
  segment: z.enum(TRAFFIC_SEGMENTS).catch("human"),
  tz: timeZoneSchema,
});

/** Lenient on purpose: the URL is hand-editable, bad values mean defaults. */
export function parseTrafficQuery(params: URLSearchParams) {
  const { range, segment, tz } = querySchema.parse({
    range: params.get("range") ?? undefined,
    segment: params.get("segment") ?? undefined,
    tz: params.get("tz") ?? undefined,
  });

  const filters: TrafficFilters = {};
  for (const dimension of TRAFFIC_DIMENSIONS) {
    const value = params.get(dimension);
    if (value) filters[dimension] = value.slice(0, 200);
  }

  return { range, segment, filters, timeZone: tz };
}
