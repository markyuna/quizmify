"use client";

import * as React from "react";
import axios from "axios";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

/** False when the server has no VAPID key: push UI should render nothing. */
export const PUSH_AVAILABLE = Boolean(VAPID_PUBLIC_KEY);

export type PushState =
  | "loading"
  | "unsupported"
  // iOS only exposes Web Push to home-screen web apps (16.4+).
  | "ios-needs-install"
  | "denied"
  | "disabled"
  | "enabled";

export type PushEnableResult = "enabled" | "denied" | "dismissed" | "error";

function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function getRegistration(): Promise<ServiceWorkerRegistration> {
  // updateViaCache "none": always revalidate sw.js itself (see next.config.ts headers).
  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  return navigator.serviceWorker.ready;
}

/**
 * This device's Web Push subscription (src/lib/push.ts, public/sw.js):
 * detects whether push is possible here and on, and turns it on/off.
 * Shared by PushNotificationsToggle (/account) and ChatPushBanner (chat).
 * Each instance detects the state on mount.
 */
export function usePushSubscription() {
  const [state, setState] = React.useState<PushState>("loading");
  const [busy, setBusy] = React.useState(false);

  const detect = React.useCallback(async (): Promise<PushState> => {
    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    if (!supported) {
      return isIos() && !isStandalone() ? "ios-needs-install" : "unsupported";
    }
    if (Notification.permission === "denied") return "denied";

    // Registered up front so a click handler can ask for permission
    // straight away -- iOS only shows the prompt inside a user gesture.
    const registration = await getRegistration();
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return "disabled";

    // Re-sync: the server may have pruned this device's row (e.g. after a
    // transient 410) while the browser still holds the subscription.
    await axios.post("/api/push/subscription", subscription.toJSON()).catch(() => undefined);
    return "enabled";
  }, []);

  React.useEffect(() => {
    if (!VAPID_PUBLIC_KEY) return;
    let cancelled = false;
    detect()
      .then((next) => {
        if (!cancelled) setState(next);
      })
      .catch(() => {
        if (!cancelled) setState("unsupported");
      });
    return () => {
      cancelled = true;
    };
  }, [detect]);

  const enable = React.useCallback(async (): Promise<PushEnableResult> => {
    if (!VAPID_PUBLIC_KEY) return "error";
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "disabled");
        return permission === "denied" ? "denied" : "dismissed";
      }

      const registration = await getRegistration();
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        }));

      await axios.post("/api/push/subscription", subscription.toJSON());
      setState("enabled");
      return "enabled";
    } catch {
      return "error";
    } finally {
      setBusy(false);
    }
  }, []);

  const disable = React.useCallback(async (): Promise<boolean> => {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await axios.delete("/api/push/subscription", { data: { endpoint: subscription.endpoint } });
        await subscription.unsubscribe();
      }
      setState("disabled");
      return true;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const sendTest = React.useCallback(async (): Promise<boolean> => {
    setBusy(true);
    try {
      await axios.post("/api/push/test");
      return true;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return { state, busy, enable, disable, sendTest };
}
