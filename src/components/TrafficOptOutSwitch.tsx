"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ChartColumn } from "lucide-react";

import SettingSwitch from "@/components/account/SettingSwitch";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { hasTrafficOptOut, setTrafficOptOut, subscribeToTrafficOptOut } from "@/lib/traffic/optOut";
import { cn } from "@/lib/utils";

/**
 * Audience-measurement opt-out on the privacy page. Works without an account
 * and is saved in this browser only, since there is no visitor identity to
 * attach the choice to.
 */
export default function TrafficOptOutSwitch() {
  const t = useTranslations("TrafficOptOut");
  const optedOut = React.useSyncExternalStore(subscribeToTrafficOptOut, hasTrafficOptOut, () => false);

  return (
    <div className={cn("px-4 py-2 sm:px-5", DASHBOARD_CARD)}>
      <SettingSwitch
        icon={ChartColumn}
        label={t("label")}
        description={optedOut ? t("off") : t("on")}
        checked={!optedOut}
        onChange={(measured) => setTrafficOptOut(!measured)}
      />
    </div>
  );
}
