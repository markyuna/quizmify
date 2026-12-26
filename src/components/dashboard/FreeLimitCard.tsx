import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Lock, Zap } from "lucide-react";

import TrialOfferButton from "@/components/TrialOfferButton";
import { resolvePaywallMessage, type PaywallMessageContext } from "@/lib/paywallMessages";
import { FREE_TRIAL_DAYS } from "@/lib/premium";

const CTA =
  "card-lift sheen inline-flex h-auto shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 whitespace-normal px-5 py-2.5 text-center text-sm font-bold text-white";

/** Shown to a free account that has reached the free plan's last level. */
export default async function FreeLimitCard({ context }: { context: PaywallMessageContext }) {
  const [t, tTrial, tRoot] = await Promise.all([
    getTranslations("Dashboard"),
    getTranslations("Trial"),
    getTranslations(),
  ]);
  const message = resolvePaywallMessage(context);

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-violet-400/40 bg-slate-900 p-4 text-white shadow-lg shadow-violet-500/10 dark:bg-slate-950 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-300">{t("freeLimitReached")}</p>
          <h2 className="mt-0.5 text-base font-bold leading-5">{t("atLevel2")}</h2>
          <p className="mt-1 text-pretty text-sm leading-5 text-white/70">
            {tRoot(message.messageKey, message.values(context))}
          </p>
        </div>
      </div>

      {context.usedFreeTrial ? (
        <Link href="/upgrade" className={CTA}>
          <Zap className="h-4 w-4" aria-hidden="true" />
          {t("upgradeToPro")}
        </Link>
      ) : (
        <div className="flex shrink-0 flex-col items-stretch gap-1.5 text-center">
          <TrialOfferButton days={FREE_TRIAL_DAYS} className={CTA} />
          <Link href="/upgrade" className="py-1 text-xs font-medium text-white/70 hover:text-white">
            {tTrial("orUpgrade")}
          </Link>
        </div>
      )}
    </section>
  );
}
