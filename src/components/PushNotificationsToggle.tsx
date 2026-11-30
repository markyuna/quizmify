"use client";

import * as React from "react";
import axios from "axios";
import { useTranslations } from "next-intl";
import { BellRing, Loader2, Send } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "./ui/use-toast";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

type PushState =
  | "loading"
  | "unsupported"
  // iOS only exposes Web Push to home-screen web apps (16.4+).
  | "ios-needs-install"
  | "denied"
  | "disabled"
  | "enabled";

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
 * Per-device Web Push switch inside NotificationPreferencesCard. Push is a
 * delivery channel, not a preference: when this device is subscribed, the
 * streak and Daily Challenge reminders the toggles below allow arrive as a
 * notification instead of an email (see the cron and src/lib/push.ts).
 * Renders nothing when the server has no VAPID key configured.
 */
export default function PushNotificationsToggle() {
  const t = useTranslations("Account");
  const { toast } = useToast();
  const [state, setState] = React.useState<PushState>("loading");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!VAPID_PUBLIC_KEY) return;
    let cancelled = false;

    async function detect() {
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!supported) {
        return isIos() && !isStandalone() ? "ios-needs-install" : "unsupported";
      }
      if (Notification.permission === "denied") return "denied";

      // Registered up front so the click handler can ask for permission
      // straight away -- iOS only shows the prompt inside a user gesture.
      const registration = await getRegistration();
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) return "disabled";

      // Re-sync: the server may have pruned this device's row (e.g. after a
      // transient 410) while the browser still holds the subscription.
      await axios.post("/api/push/subscription", subscription.toJSON()).catch(() => undefined);
      return "enabled";
    }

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
  }, []);

  if (!VAPID_PUBLIC_KEY) return null;

  async function enable() {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "disabled");
        return;
      }

      const registration = await getRegistration();
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY!),
        }));

      await axios.post("/api/push/subscription", subscription.toJSON());
      setState("enabled");
      toast({ title: t("pushEnabledToast") });
    } catch {
      toast({ title: t("somethingWentWrong"), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await axios.delete("/api/push/subscription", { data: { endpoint: subscription.endpoint } });
        await subscription.unsubscribe();
      }
      setState("disabled");
    } catch {
      toast({ title: t("somethingWentWrong"), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    setBusy(true);
    try {
      await axios.post("/api/push/test");
      toast({ title: t("pushTestSent") });
    } catch {
      toast({ title: t("pushTestFailed"), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  const enabled = state === "enabled";
  const canToggle = state === "enabled" || state === "disabled";

  const hint =
    state === "ios-needs-install"
      ? t("pushIosInstall")
      : state === "denied"
        ? t("pushDenied")
        : state === "unsupported"
          ? t("pushUnsupported")
          : null;

  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3 dark:border-violet-500/20 dark:bg-violet-500/10">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        disabled={!canToggle || busy}
        onClick={enabled ? disable : enable}
        className="flex w-full items-center justify-between gap-3 text-left disabled:cursor-default"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
            {busy || state === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BellRing className="h-4 w-4" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">{t("pushLabel")}</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">{t("pushDesc")}</span>
          </span>
        </span>

        {canToggle && (
          <span
            className={cn(
              "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
              enabled ? "bg-violet-500" : "bg-slate-300 dark:bg-white/20"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
                enabled ? "translate-x-[22px]" : "translate-x-0.5"
              )}
            />
          </span>
        )}
      </button>

      {hint && <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{hint}</p>}

      {enabled && (
        <button
          type="button"
          onClick={sendTest}
          disabled={busy}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 underline hover:text-violet-700 disabled:opacity-60 dark:text-violet-300 dark:hover:text-violet-200"
        >
          <Send className="h-3 w-3" aria-hidden="true" />
          {t("pushTest")}
        </button>
      )}
    </div>
  );
}
