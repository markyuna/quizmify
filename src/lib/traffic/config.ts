/**
 * Shared by the browser tracker and the server, so nothing here may import
 * server-only code.
 */

/**
 * localStorage flag that stops this browser from being measured. Set by the
 * opt-out switch on /confidentialite, and automatically for admins when they
 * open /admin (so their visits stay out even when signed out).
 */
export const TRAFFIC_OPT_OUT_KEY = "quizmify:traffic-opt-out";

/** How often an open, in-use page reports its engaged time. */
export const TRAFFIC_PING_INTERVAL_MS = 60 * 1000;

/** Without any input for this long, a visible page stops counting as in use. */
export const TRAFFIC_IDLE_AFTER_MS = 2 * 60 * 1000;

/** Hard cap on the engaged time one page view can report. */
export const TRAFFIC_MAX_ENGAGED_MS = 4 * 60 * 60 * 1000;

/** "Online now" = seen within this window. Must exceed the ping interval. */
export const TRAFFIC_LIVE_WINDOW_MINUTES = 5;

/** Inactivity that ends a visit; the next page view starts a new one. */
export const TRAFFIC_VISIT_GAP_MINUTES = 30;

/** A one-page visit shorter than this counts as a bounce. */
export const TRAFFIC_BOUNCE_ENGAGED_MS = 10 * 1000;

/**
 * Retention stated in the privacy policy (src/content/legal/confidentialite.ts,
 * sections 6 and 7) -- change both together.
 */
export const TRAFFIC_RETENTION_MONTHS = 25;

/** Page views one visitor may record per minute before the rest is dropped. */
export const TRAFFIC_MAX_VIEWS_PER_MINUTE = 60;

/** Steps recorded in TrafficEvent; the other funnel steps are page views. */
export type FunnelEvent = "guest_start" | "guest_finish" | "signup" | "account_game" | "checkout";
