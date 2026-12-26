"use client";

import { useTranslations } from "next-intl";
import { Copy } from "lucide-react";

import { Button } from "./ui/button";
import { useToast } from "./ui/use-toast";

export default function ReferralLinkCard({ referralLink }: { referralLink: string }) {
  const t = useTranslations("Referrals");
  const { toast } = useToast();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(referralLink);
    toast({ title: t("linkCopied") });
  };

  return (
    <div className="rounded-[1.5rem] border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t("linkLabel")}</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          readOnly
          aria-label={t("linkLabel")}
          onFocus={(event) => event.currentTarget.select()}
          value={referralLink}
          className="h-11 w-full min-w-0 truncate rounded-xl border border-slate-200 bg-slate-50 px-3 text-base text-slate-700 sm:flex-1 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
        />
        <Button onClick={handleCopy} className="sheen shrink-0 rounded-xl">
          <Copy className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("copyLink")}
        </Button>
      </div>
    </div>
  );
}
