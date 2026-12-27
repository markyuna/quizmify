"use client";

import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Bell, Brain, Flame, HeartHandshake, MessageCircle, Swords, Trophy, UserPlus, type LucideIcon } from "lucide-react";

import SettingSwitch from "./account/SettingSwitch";
import PushNotificationsToggle from "./PushNotificationsToggle";
import { useToast } from "./ui/use-toast";

type NotificationPreferences = {
  streakReminderEmail: boolean;
  dailyChallengeEmail: boolean;
  weeklySummaryEmail: boolean;
  winbackEmail: boolean;
  neuronsReminderEmail: boolean;
  chatMessageNotifications: boolean;
  challengeResultNotifications: boolean;
  challengeInviteNotifications: boolean;
};

const TOGGLES: {
  key: keyof NotificationPreferences;
  icon: LucideIcon;
  labelKey: string;
  descKey: string;
}[] = [
  { key: "streakReminderEmail", icon: Flame, labelKey: "streakReminderLabel", descKey: "streakReminderDesc" },
  {
    key: "dailyChallengeEmail",
    icon: Trophy,
    labelKey: "dailyChallengeReminderLabel",
    descKey: "dailyChallengeReminderDesc",
  },
  { key: "weeklySummaryEmail", icon: Bell, labelKey: "weeklySummaryLabel", descKey: "weeklySummaryDesc" },
  { key: "winbackEmail", icon: HeartHandshake, labelKey: "winbackLabel", descKey: "winbackDesc" },
  { key: "neuronsReminderEmail", icon: Brain, labelKey: "neuronsReminderLabel", descKey: "neuronsReminderDesc" },
  {
    key: "chatMessageNotifications",
    icon: MessageCircle,
    labelKey: "chatMessagesLabel",
    descKey: "chatMessagesDesc",
  },
  {
    key: "challengeInviteNotifications",
    icon: UserPlus,
    labelKey: "challengeInvitesLabel",
    descKey: "challengeInvitesDesc",
  },
  {
    key: "challengeResultNotifications",
    icon: Swords,
    labelKey: "challengeResultsLabel",
    descKey: "challengeResultsDesc",
  },
];

/** What the player hears about; how it arrives depends on the switch for this device. */
export default function NotificationPreferencesCard() {
  const t = useTranslations("Account");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: async () => {
      const res = await axios.get<NotificationPreferences>("/api/notifications/preferences");
      return res.data;
    },
  });

  const { mutate: updatePreference, isPending } = useMutation({
    mutationFn: async (patch: Partial<NotificationPreferences>) => {
      const res = await axios.patch<NotificationPreferences>("/api/notifications/preferences", patch);
      return res.data;
    },
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: ["notification-preferences"] });
      const previous = queryClient.getQueryData<NotificationPreferences>(["notification-preferences"]);
      if (previous) {
        queryClient.setQueryData(["notification-preferences"], { ...previous, ...patch });
      }
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["notification-preferences"], context.previous);
      }
      toast({ title: t("somethingWentWrong"), variant: "destructive" });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["notification-preferences"], updated);
    },
  });

  return (
    <>
      <PushNotificationsToggle />
      <div className="divide-y divide-slate-200/80 dark:divide-white/10">
        {TOGGLES.map(({ key, icon, labelKey, descKey }) => (
          <SettingSwitch
            key={key}
            icon={icon}
            label={t(labelKey)}
            description={t(descKey)}
            checked={data?.[key] ?? true}
            disabled={isLoading || isPending}
            onChange={(checked) => updatePreference({ [key]: checked })}
          />
        ))}
      </div>
    </>
  );
}
