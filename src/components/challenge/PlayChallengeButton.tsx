"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useGuestId } from "@/hooks/useGuestRound";

/** Starts the visitor's go at a challenge. */
export default function PlayChallengeButton({ challengeId }: { challengeId: string }) {
  const t = useTranslations("Challenge");
  const router = useRouter();
  const { toast } = useToast();
  // Sets the cookie the server recognises a visitor without an account by.
  const guestId = useGuestId();
  const [loading, setLoading] = React.useState(false);

  async function play() {
    setLoading(true);
    try {
      const response = await fetch(`/api/challenge/${challengeId}/play`, { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        router.push(`/play/mcq/${data.gameId}`);
        return;
      }
      if (data.error === "FREE_LIMIT_REACHED") {
        router.push("/upgrade");
        return;
      }
      toast({ title: t(data.error === "CHALLENGE_FULL" ? "full" : "startFailed"), variant: "destructive" });
    } catch {
      toast({ title: t("startFailed"), variant: "destructive" });
    }
    setLoading(false);
  }

  return (
    <Button onClick={play} disabled={loading || !guestId} size="lg" className="h-12 w-full">
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Play className="mr-2 h-4 w-4" aria-hidden="true" />
      )}
      {t("accept")}
    </Button>
  );
}
