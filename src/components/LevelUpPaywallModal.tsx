"use client";

import Link from "next/link";
import { Zap } from "lucide-react";
import { useTranslations } from "next-intl";

import ProPerks from "@/components/pro/ProPerks";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type LevelUpPaywallModalProps = {
  open: boolean;
  /** Formatted, from getProPrice(). */
  price: string;
  onClose: () => void;
  onUpgrade: () => void;
};

/**
 * Presentational only -- analytics live in LevelUpPaywallWrapper, which
 * owns the open/close decision. Firing events here too would double-count
 * every dismissal and every upgrade click, since both handlers run.
 */
export default function LevelUpPaywallModal({
  open,
  price,
  onClose,
  onUpgrade,
}: LevelUpPaywallModalProps) {
  const t = useTranslations("LevelUpPaywall");

  // Routed through a handler so overlay clicks and Esc are counted the
  // same way as the explicit close buttons.
  const handleOpenChange = (next: boolean) => {
    if (!next) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Only the perks scroll when the screen is short: the price and the
          buttons stay in sight. */}
      <DialogContent className="flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md flex-col rounded-3xl p-5 md:w-[calc(100%-1.5rem)]">
        <DialogHeader className="shrink-0 px-6 text-center sm:text-center">
          <DialogTitle className="text-balance text-xl font-black leading-tight text-slate-900 dark:text-white">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 overflow-y-auto rounded-2xl bg-violet-50 p-4 dark:bg-violet-500/10">
          <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{t("perksTitle")}</h3>
          <ProPerks className="gap-2" />
        </div>

        <p className="flex shrink-0 flex-wrap items-baseline justify-center gap-x-2 text-center">
          <span className="text-3xl font-black text-violet-700 dark:text-violet-300">{price}</span>
          <span className="text-sm text-slate-600 dark:text-slate-300">{t("oneTimePayment")}</span>
        </p>

        <div className="grid shrink-0 gap-2">
          <Button asChild className="sheen h-auto min-h-12 whitespace-normal py-3 text-base font-bold" onClick={onUpgrade}>
            <Link href="/upgrade">
              <Zap className="mr-2 h-5 w-5 shrink-0" aria-hidden="true" />
              {t("upgradeButton")}
            </Link>
          </Button>
          <Button variant="ghost" onClick={onClose}>
            {t("declineButton")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
