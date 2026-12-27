"use client";

import { useTranslations } from "next-intl";
import { BellRing, Loader2, Send } from "lucide-react";

import { PUSH_AVAILABLE, usePushSubscription } from "@/hooks/usePushSubscription";
import SettingSwitch from "./account/SettingSwitch";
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

  const loading = busy || state === "loading";

  return (
    <div className="mb-2 rounded-2xl border border-violet-300/60 bg-violet-50 px-3 py-1 dark:border-violet-400/30 dark:bg-violet-500/10">
      <SettingSwitch
        icon={loading ? Loader2 : BellRing}
        iconClassName={loading ? "animate-spin" : undefined}
        label={t("pushLabel")}
        description={t("pushDesc")}
        checked={enabled}
        disabled={!canToggle || busy}
        showSwitch={canToggle}
        onChange={(checked) => (checked ? handleEnable() : handleDisable())}
      />
      {hint && <p className="pb-2 text-pretty text-xs leading-4 text-slate-700 dark:text-slate-200">{hint}</p>}
      {enabled && (
        <button
          type="button"
          onClick={handleTest}
          disabled={busy}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-violet-700 underline underline-offset-4 disabled:opacity-60 dark:text-violet-300"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {t("pushTest")}
        </button>
      )}
    </div>
  );
}
