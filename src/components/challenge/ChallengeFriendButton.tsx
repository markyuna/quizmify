"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Loader2, Swords } from "lucide-react";

import InviteFriends from "@/components/challenge/InviteFriends";
import ShareActions from "@/components/ShareActions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import type { InvitableFriend } from "@/lib/challengeInvites";
import type { ChallengeKind } from "@/lib/share";

type ChallengeFriendButtonProps = {
  /** What gameId is the id of. */
  kind?: ChallengeKind;
  gameId: string;
  topic: string;
  correct: number;
  total: number;
  className?: string;
};

type ReadyChallenge = { id: string; url: string; previewPath: string; friends: InvitableFriend[] };

/** Sends a finished game to friends on Quizmify, or as a link anyone can play, with or without an account. */
export default function ChallengeFriendButton({
  kind = "quiz",
  gameId,
  topic,
  correct,
  total,
  className,
}: ChallengeFriendButtonProps) {
  const t = useTranslations("Challenge");
  const { toast } = useToast();
  const [challenge, setChallenge] = React.useState<ReadyChallenge | null>(null);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  // The link is created before the dialog opens, and shared from a second tap:
  // browsers only show the share sheet right after one, not after a request.
  // Asked again each time it opens, for who has been invited or has played.
  async function openDialog() {
    setLoading(true);
    try {
      const response = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, kind }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setChallenge(await response.json());
      setOpen(true);
    } catch {
      toast({ title: t("createFailed"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button onClick={openDialog} disabled={loading} className={className}>
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Swords className="mr-2 h-4 w-4" aria-hidden="true" />
        )}
        {t("challengeFriend")}
      </Button>

      {challenge && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            className="max-h-[92dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-md"
            // Not the first field: on a phone that would open the keyboard.
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              (event.currentTarget as HTMLElement).focus();
            }}
          >
            <DialogHeader>
              <DialogTitle>{t("dialogTitle")}</DialogTitle>
              <DialogDescription>{t("dialogBody")}</DialogDescription>
            </DialogHeader>
            <InviteFriends challengeId={challenge.id} friends={challenge.friends} />
            {/* Also gets the image cached, so WhatsApp has it before the link is sent. */}
            <Image
              src={challenge.previewPath}
              alt=""
              width={1200}
              height={630}
              unoptimized
              className="h-auto w-full rounded-xl"
            />
            <ShareActions url={challenge.url} text={t("shareText", { topic, correct, total })} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
