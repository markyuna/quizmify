"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Clock, Loader2 } from "lucide-react";

import Link from "@/components/LocaleLink";
import { Button } from "@/components/ui/button";

const CHECK_EVERY_MS = 2500;
const MAX_CHECKS = 10;

/**
 * Between paying on Stripe and its webhook marking the account as Pro, which
 * normally takes a second or two. Re-reads the page until it does; the page
 * itself decides when to say welcome. Also what someone sees who opens this
 * address without having paid, so it never claims that they did.
 */
export default function ProPaymentPending() {
  const t = useTranslations("Upgrade");
  const router = useRouter();
  const [checks, setChecks] = useState(0);
  const waiting = checks < MAX_CHECKS;

  useEffect(() => {
    if (!waiting) return;
    const id = setTimeout(() => {
      router.refresh();
      setChecks((n) => n + 1);
    }, CHECK_EVERY_MS);
    return () => clearTimeout(id);
  }, [checks, waiting, router]);

  return (
    <div
      role="status"
      className="mx-auto w-full max-w-md rounded-3xl border border-slate-200/80 bg-white/80 p-5 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:p-8"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
        {waiting ? (
          <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
        ) : (
          <Clock className="h-7 w-7" aria-hidden="true" />
        )}
      </span>
      <h1 className="mt-4 text-balance text-2xl font-black leading-tight text-slate-900 dark:text-white">
        {waiting ? t("pendingTitle") : t("pendingSlowTitle")}
      </h1>
      <p className="mt-2 text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300">
        {waiting ? t("pendingText") : t("pendingSlowText")}
      </p>
      {!waiting && (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button onClick={() => setChecks(0)} className="h-auto min-h-11 whitespace-normal py-2">
            {t("checkAgain")}
          </Button>
          <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal py-2">
            <Link href="/contact?topic=payment">{t("contactUs")}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
