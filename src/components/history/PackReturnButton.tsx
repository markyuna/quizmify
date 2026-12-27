"use client";

import * as React from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

type PackReturnButtonProps = {
  purchaseId: string;
  neurons: number;
  /** Already formatted. */
  price: string;
  /** The return is registered and the refund has to be tried again. */
  retry: boolean;
};

/** Withdraws from a pack purchase, after asking to confirm. */
export default function PackReturnButton({ purchaseId, neurons, price, retry }: PackReturnButtonProps) {
  const t = useTranslations("PackReturns");
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [sending, setSending] = React.useState(false);

  async function send() {
    setSending(true);
    try {
      const { data } = await axios.post<{ status: "refunded" | "pending" }>("/api/neurons/refund", { purchaseId });
      const done = data.status === "refunded";
      toast({ title: t(done ? "doneTitle" : "pendingTitle"), description: t(done ? "doneBody" : "pendingBody") });
    } catch (error) {
      const used = axios.isAxiosError(error) && error.response?.data?.error === "USED";
      toast({ title: t("errorTitle"), description: t(used ? "used" : "errorBody"), variant: "destructive" });
    }
    setOpen(false);
    setSending(false);
    router.refresh();
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)} className="h-auto min-h-10 shrink-0 whitespace-normal">
        {t(retry ? "retry" : "button")}
      </Button>
      <Dialog open={open} onOpenChange={(next) => !sending && setOpen(next)}>
        <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1.5rem)] max-w-md overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="pr-6 text-balance leading-6">{t("dialogTitle", { neurons })}</DialogTitle>
            <DialogDescription className="text-pretty leading-5">{t("dialogBody", { neurons, price })}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={sending}>
              {t("cancel")}
            </Button>
            <Button type="button" onClick={send} disabled={sending}>
              {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {t("confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
