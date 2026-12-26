import { createHmac } from "node:crypto";

import { splitLocale } from "@/i18n/localized-paths";

/** Routes whose next segment is a record id (a game, or a user to add). */
const ID_ROUTES = [
  "/play/mcq",
  "/play/kahoot",
  "/statistics",
  "/crucigrama",
  "/puzzle-du-jour",
  "/peintre",
  "/morpion",
  "/akinator",
  "/friends/add",
  "/challenge",
];

/** cuid, UUID, long hex or plain number: an id wherever it shows up. */
const ID_SEGMENT = /^(c[a-z0-9]{20,}|[0-9a-f]{8}-[0-9a-f-]{27}|[0-9a-f]{16,}|\d+)$/i;

/**
 * Path as stored: no query string, trailing slash or language prefix (one
 * page in three languages is still one page), and ids replaced by
 * "[id]" -- both to group every game under one page and because
 * /friends/add/<userId> would otherwise put a user id in the table.
 */
export function normalizePath(pathname: string): string {
  let path = pathname.split(/[?#]/)[0].replace(/\/{2,}/g, "/");
  if (path.length > 1) path = path.replace(/\/$/, "");
  path = splitLocale(path).pathname;

  const idRoute = ID_ROUTES.find((route) => path.startsWith(`${route}/`));
  if (idRoute) return `${idRoute}/[id]`;

  return path
    .split("/")
    .map((segment) => (ID_SEGMENT.test(segment) ? "[id]" : segment))
    .join("/")
    .slice(0, 200);
}

/** Pages a visitor bounces through and back from: never where they came from. */
const IGNORED_REFERRERS = [/^accounts\.google\./, /^accounts\.youtube\.com$/, /(^|\.)stripe\.com$/];

/** Hostnames that belong to one source, whatever their subdomain or country. */
const SOURCE_BY_HOST: Array<[RegExp, string]> = [
  [/^mail\.google\.com$|^com\.google\.android\.gm$/, "gmail"],
  [/^gemini\.google\.com$/, "gemini"],
  [/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$|^com\.google\.android\.googlequicksearchbox$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)yahoo\.[a-z.]+$/, "yahoo"],
  [/(^|\.)ecosia\.org$/, "ecosia"],
  [/(^|\.)qwant\.com$/, "qwant"],
  [/(^|\.)(facebook|fb)\.com$/, "facebook"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/^(t\.co|x\.com|(.+\.)?twitter\.com)$/, "x"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/(^|\.)pinterest\.[a-z.]+$/, "pinterest"],
  [/(^|\.)reddit\.com$/, "reddit"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)whatsapp\.com$|^wa\.me$/, "whatsapp"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"],
  [/(^|\.)perplexity\.ai$/, "perplexity"],
  [/(^|\.)claude\.ai$/, "claude"],
  [/^copilot\.microsoft\.com$/, "copilot"],
];

/** Referring hostname without "www.", or null if absent, internal or ignored. */
export function normalizeReferrer(referrer: string | undefined, ownHosts: string[]): string | null {
  if (!referrer) return null;

  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }

  if (!host || ownHosts.some((own) => own.replace(/^www\./, "") === host)) return null;
  if (IGNORED_REFERRERS.some((pattern) => pattern.test(host))) return null;
  return host.slice(0, 120);
}

/** utm_source wins over the referrer: it was set on purpose. Null = direct. */
export function resolveSource(utmSource: string | undefined, referrerHost: string | null): string | null {
  const tagged = cleanTag(utmSource, 80)?.toLowerCase();
  if (tagged) return tagged;
  if (!referrerHost) return null;
  return (SOURCE_BY_HOST.find(([pattern]) => pattern.test(referrerHost))?.[1] ?? referrerHost).slice(0, 80);
}

export function cleanTag(value: string | null | undefined, maxLength: number): string | null {
  // Control characters include NUL, which Postgres rejects in text columns.
  const cleaned = value?.replace(/\p{Cc}/gu, "").trim().slice(0, maxLength);
  return cleaned || null;
}

/** "fr-FR,fr;q=0.9" -> "fr". */
export function parseLanguage(acceptLanguage: string | null): string | null {
  return acceptLanguage?.match(/^\s*([a-z]{2,3})\b/i)?.[1].toLowerCase() ?? null;
}

/** Automated browsers `userAgent().isBot` misses. "Cubot" is a phone brand. */
const AUTOMATION_UA =
  /headless|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|crawl|spider|scrap|(?<!cu)bot\b|preview|monitor|uptime|python|curl|wget|go-http|axios|node-fetch/i;

export function looksAutomated(ua: string): boolean {
  return ua.length < 20 || AUTOMATION_UA.test(ua);
}

/**
 * Daily pseudonym of a visitor. The day is part of the input, so the same
 * person gets an unrelated hash tomorrow; the key keeps anyone holding only
 * the table from testing IP addresses against it.
 */
export function hashVisitor(params: { ip: string; ua: string; now: Date; secret: string }): string {
  const day = params.now.toISOString().slice(0, 10);
  return createHmac("sha256", params.secret)
    .update(`traffic-visitor|${day}|${params.ip}|${params.ua}`)
    .digest("hex")
    .slice(0, 32);
}
