"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CircleAlert, Loader2, Zap } from "lucide-react";

import Link from "@/components/LocaleLink";
import { Button } from "@/components/ui/button";
import { usePageRestored } from "@/hooks/usePageRestored";
import { authPath } from "@/lib/callbackUrl";
import { cn } from "@/lib/utils";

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
      <label
        className={cn(
          "flex cursor-pointer items-start gap-3 rounded-2xl border bg-white/5 p-3 text-xs leading-5 text-white/80 transition-colors hover:bg-white/10",
          error === "consent" ? "border-amber-300" : "border-white/15"
        )}
      >
        <input
          ref={waiverRef}
          type="checkbox"
          checked={accepted}
          onChange={(event) => {
            setAccepted(event.target.checked);
            if (error === "consent") setError(null);
          }}
          aria-describedby={error === "consent" ? "pro-checkout-error" : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 accent-violet-500"
        />
        <span className="min-w-0 text-pretty">
          {t("acceptPrefix")}{" "}
          <Link href="/cgu-cgv" target="_blank" className="font-semibold text-white underline underline-offset-2">
            {t("termsOfSale")}
          </Link>{" "}
          {t("waiverText")}
        </span>
      </label>

      {error && (
        <p
          id="pro-checkout-error"
          role="alert"
          className="animate-answer-shake mt-3 flex items-start gap-2 text-sm font-medium leading-5 text-amber-200"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 text-pretty">{error === "consent" ? t("consentRequired") : t("payError")}</span>
        </p>
      )}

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
