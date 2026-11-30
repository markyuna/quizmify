import webpush from "web-push";

import { prisma } from "@/lib/db";

/**
 * Web Push delivery (VAPID). Subscriptions live in `PushSubscription`, one
 * row per device; the service worker that displays them is public/sw.js.
 *
 * Env: NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT
 * (a "mailto:" or https URL the push services can contact). With any of
 * them missing, push is simply off: sendPushToUser delivers nothing and the
 * cron falls back to email, and the /account toggle hides itself.
 */

export type PushPayload = {
  title: string;
  body: string;
  /** Same-origin path opened when the notification is tapped. */
  url: string;
  /** Notifications sharing a tag replace each other instead of stacking. */
  tag?: string;
};

// A reminder that arrives the next morning is noise: let the push service
// drop it if the device stays offline longer than this.
const PUSH_TTL_SECONDS = 6 * 60 * 60;

export const MAX_PUSH_SUBSCRIPTIONS_PER_USER = 10;

// Push services a browser can hand out as a subscription endpoint. The cron
// POSTs to whatever endpoint is stored, so anything else is refused at
// subscribe time rather than letting a crafted "subscription" point the
// server at an arbitrary URL.
const PUSH_SERVICE_HOST_SUFFIXES = [
  "fcm.googleapis.com", // Chrome, Edge (Chromium), Samsung Internet, Opera
  "push.services.mozilla.com", // Firefox
  "push.apple.com", // Safari (macOS, iOS 16.4+ home-screen apps)
  "notify.windows.com", // legacy Edge
];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  return PUSH_SERVICE_HOST_SUFFIXES.some(
    (suffix) => url.hostname === suffix || url.hostname.endsWith(`.${suffix}`)
  );
}

let vapidConfigured: boolean | null = null;

export function isPushConfigured(): boolean {
  if (vapidConfigured !== null) return vapidConfigured;

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) {
    vapidConfigured = false;
    return false;
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidConfigured = true;
  } catch (error) {
    console.error("invalid VAPID configuration, push disabled", error);
    vapidConfigured = false;
  }
  return vapidConfigured;
}

/** Ids of every user with at least one push subscription -- one query per cron run. */
export async function getPushSubscribedUserIds(): Promise<Set<string>> {
  if (!isPushConfigured()) return new Set();

  const rows = await prisma.pushSubscription.findMany({
    select: { userId: true },
    distinct: ["userId"],
  });
  return new Set(rows.map((row) => row.userId));
}

/**
 * Sends `payload` to every device the user subscribed. Returns how many
 * deliveries the push services accepted -- 0 means the caller should fall
 * back to another channel. Subscriptions the push service reports as gone
 * (404/410: permission revoked, app uninstalled, expired) are deleted.
 */
export async function sendPushToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!isPushConfigured()) return 0;

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId },
    select: { id: true, endpoint: true, p256dh: true, auth: true },
  });

  const outcomes = await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify(payload),
          { TTL: PUSH_TTL_SECONDS }
        );
        return true;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await prisma.pushSubscription.deleteMany({ where: { id: subscription.id } });
        } else {
          console.error("push delivery failed for subscription", subscription.id, statusCode ?? error);
        }
        return false;
      }
    })
  );

  return outcomes.filter(Boolean).length;
}
