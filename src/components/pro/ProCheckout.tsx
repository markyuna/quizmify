"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, Zap } from "lucide-react";

import Link from "@/components/LocaleLink";
import TermsCheckbox, { CheckoutError } from "@/components/shop/TermsCheckbox";
import { Button } from "@/components/ui/button";
import { usePageRestored } from "@/hooks/usePageRestored";
import { authPath } from "@/lib/callbackUrl";

/**
 * The withdrawal waiver and the button that opens Stripe Checkout. Every way
 * this can fail ends in a message or on another page: the button must never
 * stay on "redirecting…".
 */
export default function ProCheckout({ price }: { price: string }) {
  const t = useTranslations("Upgrade");
  const router = useRouter();
  const waiverRef = useRef<HTMLInputElement>(null);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<"consent" | "payment" | null>(null);
  usePageRestored(() => setLoading(false));

  async function pay() {
    if (!accepted) {
      setError("consent");
      waiverRef.current?.focus();
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ waiverAccepted: true }),
      });

      // The session expired while the page was open.
      if (res.status === 401) {
        router.push(authPath("/login", "/upgrade"));
        return;
      }

      const data = (await res.json().catch(() => null)) as { url?: string } | null;
      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      // 400: bought already, in another tab. The page then shows their plan.
      if (res.status === 400) router.refresh();
    } catch {
      // Offline or cut short: same message as below.
    }
    setError("payment");
    setLoading(false);
  }

  return (
    <div>
      <TermsCheckbox
        id="pro-checkout"
        inputRef={waiverRef}
        checked={accepted}
        onCheckedChange={(checked) => {
          setAccepted(checked);
          if (error === "consent") setError(null);
        }}
        error={error === "consent" ? t("consentRequired") : null}
        onDark
      >
        {t("acceptPrefix")}{" "}
        <Link href="/cgu-cgv" target="_blank" className="font-semibold text-white underline underline-offset-2">
          {t("termsOfSale")}
        </Link>{" "}
        {t("waiverText")}
      </TermsCheckbox>
      {error === "payment" && <CheckoutError message={t("payError")} onDark />}

      <Button
        onClick={pay}
        disabled={loading}
        className="sheen mt-3 h-auto min-h-13 w-full whitespace-normal py-3 text-base font-bold"
      >
        {loading ? (
          <Loader2 className="mr-2 h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          <Zap className="mr-2 h-5 w-5 shrink-0" aria-hidden="true" />
        )}
        {loading ? t("redirecting") : t("payCta", { price })}
      </Button>
    </div>
  );
}
