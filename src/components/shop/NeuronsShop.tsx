"use client";

import * as React from "react";
import axios from "axios";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import Link from "@/components/LocaleLink";
import TermsCheckbox from "@/components/shop/TermsCheckbox";
import { usePageRestored } from "@/hooks/usePageRestored";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  NEURON_PACK_REFUND_DAYS,
  NEURON_PACKAGES,
  NEURON_PACKAGE_KEYS,
  type NeuronPackageKey,
} from "@/lib/neurons/shop";

const POPULAR_KEY: NeuronPackageKey = "LARGE";

/**
 * The Neuron package grid. Posts to /api/checkout/neurons and hands the
 * browser off to Stripe Checkout. Rendered above the ledger on
 * /history?tab=neurons; safe to drop anywhere else that needs a buy CTA.
 *
 * `showHeading={false}` drops the built-in title/subtitle for callers that
 * render their own (e.g. NeuronsPurchaseModal, which supplies a DialogTitle).
 */
export default function NeuronsShop({ showHeading = true }: { showHeading?: boolean }) {
  const t = useTranslations("NeuronsShop");
  const locale = useLocale();
  const { toast } = useToast();
  const [pending, setPending] = React.useState<NeuronPackageKey | null>(null);
  const termsRef = React.useRef<HTMLInputElement>(null);
  const [accepted, setAccepted] = React.useState(false);
  const [termsMissing, setTermsMissing] = React.useState(false);
  usePageRestored(() => setPending(null));

  const eur = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }),
    [locale]
  );

  async function buy(key: NeuronPackageKey) {
    if (!accepted) {
      setTermsMissing(true);
      termsRef.current?.focus();
      return;
    }

    setPending(key);
    try {
      const res = await axios.post<{ url?: string }>("/api/checkout/neurons", {
        packageKey: key,
        termsAccepted: true,
      });
      if (res.data.url) {
        // Keep the spinner up through the redirect.
        window.location.href = res.data.url;
        return;
      }
      throw new Error("Checkout response had no url");
    } catch (error) {
      console.error("Neuron checkout failed:", error);
      toast({ title: t("errorTitle"), description: t("errorDescription"), variant: "destructive" });
      setPending(null);
    }
  }

  return (
    <section aria-labelledby={showHeading ? "neurons-shop-heading" : undefined} aria-label={showHeading ? undefined : t("title")}>
      {showHeading && (
        <>
          <h2
            id="neurons-shop-heading"
            className="text-base font-bold leading-tight text-slate-900 dark:text-white"
          >
            {t("title")}
          </h2>
          <p className="mt-1 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{t("subtitle")}</p>
        </>
      )}

      <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", showHeading && "mt-4")}>
        {NEURON_PACKAGE_KEYS.map((key) => {
          const pkg = NEURON_PACKAGES[key];
          const popular = key === POPULAR_KEY;

          return (
            <div
              key={key}
              className={cn(
                "card-lift relative flex flex-col items-center gap-2 rounded-2xl border p-3 pt-4 text-center",
                popular
                  ? "border-violet-400 bg-violet-50 dark:border-violet-500/40 dark:bg-violet-500/10"
                  : "border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/5"
              )}
            >
              {popular && (
                <span className="absolute -top-2.5 rounded-full bg-violet-600 px-2.5 py-0.5 text-xs font-bold leading-4 text-white">
                  {t("popular")}
                </span>
              )}

              <span className="flex items-center gap-1 text-xl font-black text-violet-700 dark:text-violet-300">
                <Image src="/icono-neurona/neurona-hex-48.png" alt="" width={18} height={18} />
                {pkg.neurons}
              </span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {eur.format(pkg.amountCents / 100)}
              </span>

              <Button
                type="button"
                variant={popular ? "default" : "outline"}
                onClick={() => buy(key)}
                disabled={pending !== null}
                className="w-full px-2"
              >
                {pending === key ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span className="sr-only">{t("processing")}</span>
                  </>
                ) : (
                  t("buy")
                )}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-3">
        <TermsCheckbox
          id="neurons-shop-terms"
          inputRef={termsRef}
          checked={accepted}
          onCheckedChange={(checked) => {
            setAccepted(checked);
            setTermsMissing(false);
          }}
          error={termsMissing ? t("termsRequired") : null}
        >
          {t.rich("terms", {
            days: NEURON_PACK_REFUND_DAYS,
            link: (chunks) => (
              <Link
                href="/cgu-cgv"
                target="_blank"
                className="font-semibold text-violet-700 underline underline-offset-2 dark:text-violet-300"
              >
                {chunks}
              </Link>
            ),
          })}
        </TermsCheckbox>
      </div>
    </section>
  );
}
