"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Play, ShoppingCart } from "lucide-react";

import Link from "@/components/LocaleLink";
import NeuronsPurchaseModal from "@/components/NeuronsPurchaseModal";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type InsufficientNeuronsCtaProps = {
  /** How many Neurons short the player is. */
  missing: number;
  className?: string;
};

const ACTION_CLASS = "h-auto min-h-11 whitespace-normal px-3 py-2 text-center leading-4";

/**
 * Takes the place of the play button on a Neuron-gated start screen when the
 * player can't afford a game: how many Neurons are missing and the two ways
 * to get them -- earn them by playing quizzes (/categories), or buy them now
 * (opens NeuronsPurchaseModal).
 */
export default function InsufficientNeuronsCta({ missing, className }: InsufficientNeuronsCtaProps) {
  const t = useTranslations("NeuronsCta");
  const [showPurchase, setShowPurchase] = React.useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-center dark:border-amber-500/30 dark:bg-amber-500/10",
        className
      )}
    >
      <p className="flex items-center justify-center gap-2 text-sm font-semibold leading-5 text-amber-900 dark:text-amber-100">
        <Image src="/icono-neurona/neurona-hex-48.png" alt="" width={20} height={20} className="shrink-0" />
        <span className="min-w-0 text-balance">{t("message", { missing })}</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link
          href="/categories"
          aria-label={t("earnAriaLabel")}
          className={cn(buttonVariants({ variant: "outline" }), ACTION_CLASS, "bg-white/70 dark:bg-white/5")}
        >
          <Play className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("earnByPlaying")}
        </Link>
        <Button
          type="button"
          onClick={() => setShowPurchase(true)}
          aria-label={t("buyAriaLabel")}
          className={cn(ACTION_CLASS, "bg-violet-600 text-white hover:bg-violet-700")}
        >
          <ShoppingCart className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("buyNow")}
        </Button>
      </div>
      <NeuronsPurchaseModal open={showPurchase} onOpenChange={setShowPurchase} />
    </div>
  );
}
