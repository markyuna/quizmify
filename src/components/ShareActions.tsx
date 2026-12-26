"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

const noSubscription = () => () => {};

/** False while server-rendering, so the markup matches on hydration. */
export function useCanShare(): boolean {
  return React.useSyncExternalStore(
    noSubscription,
    () => typeof navigator.share === "function",
    () => false
  );
}

/** WhatsApp, the device's own share sheet where there is one, and the link to copy. */
export default function ShareActions({ url, text }: { url: string; text: string }) {
  const t = useTranslations("ShareLink");
  const { toast } = useToast();
  const canShare = useCanShare();
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      toast({ title: t("copyFailed"), variant: "destructive" });
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 flex-1 border-transparent bg-[#107a43] bg-none text-white hover:bg-[#0c6437] hover:text-white dark:bg-[#107a43] dark:text-white dark:hover:bg-[#0c6437]"
          )}
        >
          <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        {canShare && (
          <Button
            variant="outline"
            className="h-11 flex-1"
            // Rejects when the person closes the share sheet.
            onClick={() => void navigator.share({ text, url }).catch(() => {})}
          >
            <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("more")}
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          readOnly
          value={url}
          aria-label={t("link")}
          onFocus={(event) => event.target.select()}
          className="h-11 min-w-0 flex-1 truncate rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
        />
        <Button onClick={copy} variant="outline" className="h-11 shrink-0">
          {copied ? (
            <Check className="mr-2 h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
        </Button>
      </div>
    </div>
  );
}
