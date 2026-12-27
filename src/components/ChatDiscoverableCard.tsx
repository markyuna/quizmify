"use client";

import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";

import { parseChatError } from "@/lib/chatErrors";
import { chatKeys } from "@/hooks/chat/chatKeys";
import SettingSwitch from "./account/SettingSwitch";
import { useToast } from "./ui/use-toast";

type ChatDiscoverable = {
  discoverable: boolean;
};

const ENDPOINT = "/api/user/chat-discoverable";

/**
 * Toggle for User.chatDiscoverable -- whether non-friends can find this
 * user in the chat panel's "other players" list. Friends always see them.
 * Same query/mutation flow as CommunityVisibilityCard.
 */
export default function ChatDiscoverableCard() {
  const t = useTranslations("Chat");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: chatKeys.discoverable,
    queryFn: async () => (await axios.get<ChatDiscoverable>(ENDPOINT)).data,
  });

  const { mutate: updateDiscoverable, isPending } = useMutation({
    mutationFn: async (patch: ChatDiscoverable) => (await axios.patch<ChatDiscoverable>(ENDPOINT, patch)).data,
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: chatKeys.discoverable });
      const previous = queryClient.getQueryData<ChatDiscoverable>(chatKeys.discoverable);
      queryClient.setQueryData(chatKeys.discoverable, patch);
      return { previous };
    },
    onError: (error, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(chatKeys.discoverable, context.previous);
      }
      const parsed = parseChatError(error);
      toast({ title: t(parsed.key, parsed.values), variant: "destructive" });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(chatKeys.discoverable, updated);
    },
  });

  return (
    <SettingSwitch
      icon={MessageCircle}
      label={t("discoverableLabel")}
      description={t("discoverableDesc")}
      checked={data?.discoverable ?? true}
      disabled={isLoading || isPending}
      onChange={(checked) => updateDiscoverable({ discoverable: checked })}
    />
  );
}
