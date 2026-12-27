"use client";

import { useTranslations } from "next-intl";
import { Share2 } from "lucide-react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { buildShareUrl, type ShareCampaign } from "@/lib/share";

type ShareLinkButtonProps = {
  /** Path of this site the link opens. */
  path: string;
  campaign: ShareCampaign;
  text: string;
  variant?: ButtonProps["variant"];
  className?: string;
};

/** One tap: the device's share sheet, or the text and link copied where there isn't one. */
export default function ShareLinkButton({ path, campaign, text, variant = "outline", className }: ShareLinkButtonProps) {
  const t = useTranslations("ShareLink");
  const { toast } = useToast();

  async function share() {
    const url = buildShareUrl(window.location.origin, path, campaign);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text, url });
        return;
      } catch (error) {
        // Closed without sharing. Anything else falls back to copying.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      toast({ title: t("copied") });
    } catch {
      toast({ title: t("copyFailed"), variant: "destructive" });
    }
  }

  return (
    <Button type="button" variant={variant} onClick={share} className={className}>
      <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
      {t("share")}
    </Button>
  );
}
