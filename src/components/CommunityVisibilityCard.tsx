"use client";

import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Radio } from "lucide-react";

import SettingSwitch from "./account/SettingSwitch";
import { useToast } from "./ui/use-toast";

type CommunityVisibility = {
  showInCommunityFeed: boolean;
};

const QUERY_KEY = ["community-visibility"];

/**
 * Single toggle for User.showInCommunityFeed -- whether the homepage
 * community ticker may show this user's recent games. Same query/mutation
 * flow as NotificationPreferencesCard.
 */
export default function CommunityVisibilityCard() {
  const t = useTranslations("Account");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const res = await axios.get<CommunityVisibility>("/api/user/community-visibility");
      return res.data;
    },
  });

  const { mutate: updateVisibility, isPending } = useMutation({
    mutationFn: async (patch: CommunityVisibility) => {
      const res = await axios.patch<CommunityVisibility>("/api/user/community-visibility", patch);
      return res.data;
    },
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEY });
      const previous = queryClient.getQueryData<CommunityVisibility>(QUERY_KEY);
      queryClient.setQueryData(QUERY_KEY, patch);
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(QUERY_KEY, context.previous);
      }
      toast({ title: t("somethingWentWrong"), variant: "destructive" });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(QUERY_KEY, updated);
    },
  });

  return (
    <SettingSwitch
      icon={Radio}
      label={t("communityFeedLabel")}
      description={t("communityFeedDesc")}
      checked={data?.showInCommunityFeed ?? true}
      disabled={isLoading || isPending}
      onChange={(checked) => updateVisibility({ showInCommunityFeed: checked })}
    />
  );
}
