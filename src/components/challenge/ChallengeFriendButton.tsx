"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2, Swords } from "lucide-react";

import ShareActions from "@/components/ShareActions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

type ChallengeFriendButtonProps = {
  gameId: string;
  topic: string;
  correct: number;
  total: number;
  className?: string;
};

/** Turns a finished quiz into a link a friend can play, with or without an account. */
export default function ChallengeFriendButton({ gameId, topic, correct, total, className }: ChallengeFriendButtonProps) {
  const t = useTranslations("Challenge");
  const { toast } = useToast();
  const [url, setUrl] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  // The link is created before the dialog opens, and shared from a second tap:
  // browsers only show the share sheet right after one, not after a request.
  async function openDialog() {
    if (url) return setOpen(true);
    setLoading(true);
    try {
      const response = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setUrl((await response.json()).url);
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

      {url && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t("dialogTitle")}</DialogTitle>
              <DialogDescription>{t("dialogBody")}</DialogDescription>
            </DialogHeader>
            <ShareActions url={url} text={t("shareText", { topic, correct, total })} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
