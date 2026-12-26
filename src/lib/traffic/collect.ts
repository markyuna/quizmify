import { userAgent } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { getSiteUrl } from "@/lib/site";
import {
  TRAFFIC_MAX_ENGAGED_MS,
  TRAFFIC_MAX_VIEWS_PER_MINUTE,
  TRAFFIC_RETENTION_MONTHS,
} from "./config";
import {
  cleanTag,
  hashVisitor,
  looksAutomated,
  normalizePath,
  normalizeReferrer,
  parseLanguage,
  resolveSource,
} from "./normalize";

export const pageViewSchema = z.object({
  id: z.uuid(),
  path: z.string().startsWith("/").max(2000),
  referrer: z.string().max(2000).optional(),
  utmSource: z.string().max(500).optional(),
  utmMedium: z.string().max(500).optional(),
  utmCampaign: z.string().max(500).optional(),
  // The visitor already interacted on an earlier page of this same load.
  interacted: z.boolean().optional(),
  // navigator.webdriver
  automated: z.boolean().optional(),
});

export const pingSchema = z.object({
  id: z.uuid(),
  engagedMs: z.number().int().min(0).max(TRAFFIC_MAX_ENGAGED_MS),
  interacted: z.boolean(),
});

/**
 * Only the production deployment records traffic: previews and local dev
 * share the production database and would pollute it. TRAFFIC_COLLECT=1
 * forces it on, for testing against a throwaway database.
 */
export function isTrafficCollectionEnabled(): boolean {
  return process.env.VERCEL_ENV === "production" || process.env.TRAFFIC_COLLECT === "1";
}

/** Rejects posts from other sites. Not a security boundary -- just hygiene. */
export function isSameOriginRequest(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

function deviceType(type: string | undefined): string {
  if (!type) return "desktop";
  return type === "mobile" || type === "tablet" ? type : "other";
}

/** Null when the key isn't configured, in which case nothing is recorded. */
export function visitorHashFrom(headers: Headers, now: Date): string | null {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return null;
  // Vercel overwrites x-forwarded-for, so a client can't choose its value.
  // Used for the hash only, never stored or logged.
  const ip = headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return hashVisitor({ ip, ua: headers.get("user-agent") ?? "", now, secret });
}

export async function recordPageView(req: Request, input: z.infer<typeof pageViewSchema>): Promise<void> {
  const now = new Date();
  const { headers } = req;
  const agent = userAgent(req);
  const visitorHash = visitorHashFrom(headers, now);
  if (!visitorHash) return;

  const recentViews = await prisma.trafficPageView.count({
    where: { visitorHash, createdAt: { gte: new Date(now.getTime() - 60_000) } },
  });
  if (recentViews >= TRAFFIC_MAX_VIEWS_PER_MINUTE) return;

  const country = headers.get("x-vercel-ip-country")?.toUpperCase();
  const referrerHost = normalizeReferrer(input.referrer, [
    headers.get("host")?.split(":")[0] ?? "",
    new URL(getSiteUrl()).hostname,
  ]);

  await prisma.trafficPageView.createMany({
    data: [
      {
        id: input.id,
        createdAt: now,
        lastSeenAt: now,
        visitorHash,
        path: cleanTag(normalizePath(input.path), 200) ?? "/",
        referrerHost,
        source: resolveSource(input.utmSource, referrerHost),
        utmMedium: cleanTag(input.utmMedium, 80)?.toLowerCase() ?? null,
        utmCampaign: cleanTag(input.utmCampaign, 120),
        country: country && /^[A-Z]{2}$/.test(country) ? country : null,
        device: deviceType(agent.device.type),
        browser: cleanTag(agent.browser.name, 40),
        os: cleanTag(agent.os.name, 40),
        language: parseLanguage(headers.get("accept-language")),
        interacted: input.interacted ?? false,
        isBot: agent.isBot || input.automated === true || looksAutomated(agent.ua),
      },
    ],
    // A retried request carries the same id.
    skipDuplicates: true,
  });
}

/** Pings can arrive out of order, so both fields only ever move forward. */
export async function recordPing(input: z.infer<typeof pingSchema>): Promise<void> {
  await prisma.$executeRaw`
    UPDATE "TrafficPageView"
    SET "engagedMs" = GREATEST("engagedMs", ${input.engagedMs}),
        "interacted" = "interacted" OR ${input.interacted},
        "lastSeenAt" = (now() AT TIME ZONE 'UTC')
    WHERE id = ${input.id}::uuid
      AND "createdAt" > (now() AT TIME ZONE 'UTC') - interval '1 day'
  `;
}

/**
 * Deletes what was recorded today for this visitor, when they opt out.
 * Earlier days can't be found: their hash was different.
 */
export async function forgetVisitor(headers: Headers): Promise<void> {
  const visitorHash = visitorHashFrom(headers, new Date());
  if (!visitorHash) return;
  await prisma.trafficPageView.deleteMany({ where: { visitorHash } });
  await prisma.trafficEvent.deleteMany({ where: { visitorHash } });
}

/** Deletes traffic data past the retention period announced to visitors. */
export async function purgeOldTraffic(now = new Date()): Promise<number> {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - TRAFFIC_RETENTION_MONTHS);
  const where = { createdAt: { lt: cutoff } };
  const views = await prisma.trafficPageView.deleteMany({ where });
  const events = await prisma.trafficEvent.deleteMany({ where });
  return views.count + events.count;
}
