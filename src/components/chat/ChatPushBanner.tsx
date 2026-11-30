"use client";

import * as React from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { BellRing, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { PUSH_AVAILABLE, usePushSubscription } from "@/hooks/usePushSubscription";

const DISMISS_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
const DISMISS_STORAGE_KEY = "quizmify_chat_push_banner_dismissed_at";

function isInDismissCooldown(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
    return raw !== null && Date.now() - Number(raw) < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

/**
 * Nudge at the top of the chat contacts list to turn on push for this
 * device, so new messages reach the user when Quizmify is closed (see
 * src/lib/chatNotifications.ts). Shown only while push is possible but off
 * here -- or, on iPhone outside the home-screen app, with the install hint
 * instead of a button -- and the "Messages from your friends" preference is
 * on. Dismissed for 30 days per browser.
 */
export default function ChatPushBanner() {
  const t = useTranslations("Chat");
  const { toast } = useToast();
  const { state, busy, enable } = usePushSubscription();

  // Same query (key and endpoint) as NotificationPreferencesCard, so the
  // two share a cache: turning chat messages off there hides this banner.
  const preferences = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: async () =>
      (await axios.get<{ chatMessageNotifications?: boolean }>("/api/notifications/preferences")).data,
    enabled: PUSH_AVAILABLE,
    staleTime: 5 * 60 * 1000,
  });

  // Starts hidden: localStorage is only read after mount (SSR-safe).
  const [dismissed, setDismissed] = React.useState(true);
  React.useEffect(() => {
    setDismissed(isInDismissCooldown());
  }, []);

  const relevant = state === "disabled" || state === "ios-needs-install";
  if (!PUSH_AVAILABLE || dismissed || !relevant || preferences.data?.chatMessageNotifications !== true) {
    return null;
  }

  function handleDismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Best-effort -- worst case it shows again next time.
    }
  }

  async function handleEnable() {
    const result = await enable();
    if (result === "enabled") toast({ title: t("pushBannerEnabled") });
    else if (result === "error") toast({ title: t("pushBannerError"), variant: "destructive" });
  }

  return (
    <div
      role="region"
      aria-label={t("pushBannerTitle")}
      className="mx-3 mb-1 flex items-start gap-2.5 rounded-2xl border border-violet-200/70 bg-violet-50/80 p-3 dark:border-violet-500/20 dark:bg-violet-500/10"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
        <BellRing className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t("pushBannerTitle")}</p>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
          {state === "ios-needs-install" ? t("pushBannerIosInstall") : t("pushBannerBody")}
        </p>
        {state === "disabled" && (
          <Button type="button" size="sm" className="mt-2 h-8 rounded-full px-3" disabled={busy} onClick={handleEnable}>
            {t("pushBannerEnable")}
          </Button>
        )}
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={t("pushBannerDismiss")}
        className="-m-1 shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
