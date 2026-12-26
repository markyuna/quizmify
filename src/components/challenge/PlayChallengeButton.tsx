"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useGuestId } from "@/hooks/useGuestRound";
import { isPlayerNameAllowed, PLAYER_NAME_MAX_LENGTH } from "@/lib/playerName";

type PlayChallengeButtonProps = {
  challengeId: string;
  /** For visitors without an account: lets them say who they are, or not. */
  askName: boolean;
};

/** Starts the visitor's go at a challenge. */
export default function PlayChallengeButton({ challengeId, askName }: PlayChallengeButtonProps) {
  const t = useTranslations("Challenge");
  const router = useRouter();
  const { toast } = useToast();
  // Sets the cookie the server recognises a visitor without an account by.
  const guestId = useGuestId();
  const nameId = React.useId();
  const [name, setName] = React.useState("");
  const [nameInvalid, setNameInvalid] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function play(event: React.FormEvent) {
    event.preventDefault();
    if (loading || !guestId) return;
    if (!isPlayerNameAllowed(name)) {
      setNameInvalid(true);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/challenge/${challengeId}/play`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(askName ? { name } : {}),
      });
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
    <form onSubmit={play} className="space-y-4">
      {askName && (
        <div className="space-y-2 text-left">
          <Label htmlFor={nameId}>{t("nameLabel")}</Label>
          <Input
            id={nameId}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setNameInvalid(false);
            }}
            maxLength={PLAYER_NAME_MAX_LENGTH}
            autoComplete="nickname"
            enterKeyHint="go"
            aria-invalid={nameInvalid}
            aria-describedby={nameInvalid ? `${nameId}-error` : undefined}
            // 16px: below that, iPhones zoom the page in when the field is tapped.
            className="text-base"
          />
          {nameInvalid && (
            <p id={`${nameId}-error`} role="alert" className="text-sm text-red-600 dark:text-red-400">
              {t("nameInvalid")}
            </p>
          )}
        </div>
      )}
      <Button type="submit" disabled={loading || !guestId} size="lg" className="h-12 w-full">
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Play className="mr-2 h-4 w-4" aria-hidden="true" />
        )}
        {t("accept")}
      </Button>
    </form>
  );
}
