"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BellRing, Loader2, Send } from "lucide-react";

import { cn } from "@/lib/utils";
import { PUSH_AVAILABLE, usePushSubscription } from "@/hooks/usePushSubscription";
import { useToast } from "./ui/use-toast";

/**
 * Per-device Web Push switch inside NotificationPreferencesCard. Push is a
 * delivery channel, not a preference: when this device is subscribed, the
 * reminders and chat messages the toggles below allow arrive as a
 * notification instead of an email (see the cron and src/lib/push.ts).
 * Renders nothing when the server has no VAPID key configured.
 */
export default function PushNotificationsToggle() {
  const t = useTranslations("Account");
  const { toast } = useToast();
  const { state, busy, enable, disable, sendTest } = usePushSubscription();

  if (!PUSH_AVAILABLE) return null;

  async function handleEnable() {
    const result = await enable();
    if (result === "enabled") toast({ title: t("pushEnabledToast") });
    else if (result === "error") toast({ title: t("somethingWentWrong"), variant: "destructive" });
  }

  async function handleDisable() {
    if (!(await disable())) toast({ title: t("somethingWentWrong"), variant: "destructive" });
  }

  async function handleTest() {
    const ok = await sendTest();
    toast(ok ? { title: t("pushTestSent") } : { title: t("pushTestFailed"), variant: "destructive" });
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
        onClick={enabled ? handleDisable : handleEnable}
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
          onClick={handleTest}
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
