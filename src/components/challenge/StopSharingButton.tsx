"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

export default function StopSharingButton({ challengeId }: { challengeId: string }) {
  const t = useTranslations("Challenge");
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function stop() {
    setLoading(true);
    const response = await fetch(`/api/challenge/${challengeId}`, { method: "DELETE" }).catch(() => null);
    if (response?.ok) {
      toast({ title: t("stopped") });
      router.replace("/history");
      return;
    }
    setLoading(false);
    toast({ title: t("stopFailed"), variant: "destructive" });
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        {t("stop")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("stopTitle")}</DialogTitle>
            <DialogDescription>{t("stopBody")}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              {t("cancel")}
            </Button>
            <Button variant="destructive" onClick={stop} disabled={loading}>
              {t("stop")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
