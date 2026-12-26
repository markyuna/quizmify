"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { hasTrafficOptOut, setTrafficOptOut, subscribeToTrafficOptOut } from "@/lib/traffic/optOut";
import { cn } from "@/lib/utils";

/**
 * Audience-measurement opt-out on the privacy page. Works without an account
 * and is saved in this browser only, since there is no visitor identity to
 * attach the choice to. Same toggle look as CommunityVisibilityCard.
 */
export default function TrafficOptOutSwitch() {
  const t = useTranslations("TrafficOptOut");
  const optedOut = React.useSyncExternalStore(subscribeToTrafficOptOut, hasTrafficOptOut, () => false);
  const checked = !optedOut;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => setTrafficOptOut(checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/60 p-4 text-left transition dark:border-white/10 dark:bg-white/5"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">{t("label")}</span>
        <span className="block text-xs text-slate-500 dark:text-slate-400">
          {checked ? t("on") : t("off")}
        </span>
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-violet-500" : "bg-slate-300 dark:bg-white/20"
        )}
      >
        <span
          className={cn(
            "absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}
