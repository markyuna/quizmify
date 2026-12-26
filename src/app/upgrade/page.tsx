import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Check, Gift, Lock, PartyPopper, RotateCcw, Sparkles, Zap } from "lucide-react";

import ProCheckout from "@/components/pro/ProCheckout";
import ProPaymentPending from "@/components/pro/ProPaymentPending";
import ProPerks, { type ProPerkFigures } from "@/components/pro/ProPerks";
import { Button } from "@/components/ui/button";
import { getRequestLocale } from "@/i18n/get-locale";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { hasBoughtPro, isEffectivelyPro } from "@/lib/paywall";
import { getProDaysRemaining } from "@/lib/pro";
import { formatPrice, getProPrice } from "@/lib/proPrice";
import { PUZZLE_DU_JOUR_DAILY_LIMIT } from "@/lib/puzzleDuJour";
import { STREAK_PROTECTIONS_PER_MONTH } from "@/lib/streak";
import { FREE_LEVEL_CAP } from "@/lib/stripe";

const PERK_FIGURES: ProPerkFigures = {
  level: FREE_LEVEL_CAP,
  puzzles: PUZZLE_DU_JOUR_DAILY_LIMIT,
  protections: STREAK_PROTECTIONS_PER_MONTH,
};

const CTA = "h-auto min-h-12 w-full whitespace-normal py-3 text-base font-bold";
const NOTICE = "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium leading-5";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("upgrade.title"),
    description: t("upgrade.description"),
    alternates: { canonical: "/upgrade" },
  };
}

export default async function UpgradePage({ searchParams }: PageProps<"/upgrade">) {
  const [{ success, canceled, limit }, session, t] = await Promise.all([
    searchParams,
    getAuthSession(),
    getTranslations("Upgrade"),
  ]);
  const backFromPaying = success === "true";

  // Sessions end after 30 idle minutes, which a payment can take.
  if (backFromPaying && !session?.user?.id) {
    redirect(authPath("/login", "/upgrade?success=true"));
  }

  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscriptionStatus: true, premiumUntil: true },
      })
    : null;

  if (user && hasBoughtPro(user)) return <ProActive justPaid={backFromPaying} />;
  if (backFromPaying) return <ProPaymentPending />;

  const [locale, proPrice] = await Promise.all([getRequestLocale(), getProPrice()]);
  const price = formatPrice(proPrice, locale);
  const freeDaysLeft = user ? getProDaysRemaining(user) : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
      <header className="text-center">
        <h1 className="text-balance text-2xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
          {t("payOnce")}
        </p>
      </header>

      {canceled === "true" && (
        <p className={`${NOTICE} border-slate-200 bg-white/80 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200`}>
          <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 text-pretty">{t("paymentCanceled")}</span>
        </p>
      )}
      {limit === "true" && !(user && isEffectivelyPro(user)) && (
        <p className={`${NOTICE} border-violet-300/60 bg-violet-50 text-violet-800 dark:border-violet-400/30 dark:bg-violet-500/10 dark:text-violet-200`}>
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 text-pretty">{t("limitReachedBanner")}</span>
        </p>
      )}
      {freeDaysLeft !== null && (
        <p className={`${NOTICE} border-emerald-300/60 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200`}>
          <Gift className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 text-pretty">{t("temporary", { days: freeDaysLeft })}</span>
        </p>
      )}

      <section
        aria-labelledby="pro-plan"
        className="animate-result-in rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 p-0.5 shadow-2xl shadow-violet-500/20"
      >
        <div className="grid gap-5 rounded-[1.4rem] bg-slate-900 p-4 text-white dark:bg-slate-950 sm:p-6 lg:grid-cols-2 lg:gap-10 lg:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 id="pro-plan" className="text-lg font-bold leading-tight">
                {t("planName")}
              </h2>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold leading-4 ring-1 ring-white/15">
                {t("oneTime")}
              </span>
            </div>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
              <span className="text-4xl font-black leading-tight sm:text-5xl">{price}</span>
              <span className="text-sm text-white/70">{t("priceNote")}</span>
            </p>

            <div className="mt-4">
              {user ? (
                <ProCheckout price={price} />
              ) : (
                <div className="space-y-2 text-center">
                  <Button asChild className={`sheen ${CTA}`}>
                    <Link href={authPath("/register", "/upgrade")}>
                      <Zap className="mr-2 h-5 w-5 shrink-0" aria-hidden="true" />
                      {t("signupCta")}
                    </Link>
                  </Button>
                  <Link
                    href={authPath("/login", "/upgrade")}
                    className="inline-flex min-h-11 items-center px-4 text-sm font-semibold text-white underline-offset-4 hover:underline"
                  >
                    {t("loginCta")}
                  </Link>
                  <p className="text-pretty text-sm leading-5 text-white/70">{t("signupHint")}</p>
                </div>
              )}
            </div>

            <ul className="mt-4 grid gap-1.5 text-sm leading-5 text-white/80">
              {[
                { icon: Lock, label: t("securePayment") },
                { icon: RotateCcw, label: t("refundPolicy") },
                { icon: Sparkles, label: t("instantActivation") },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span className="min-w-0">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <h3 className="mb-3 text-base font-bold leading-tight">{t("perksTitle")}</h3>
            <ProPerks figures={PERK_FIGURES} onDark />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="free-plan"
        className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:p-6 md:flex-row md:items-center md:justify-between"
      >
        <div className="min-w-0">
          <h2 id="free-plan" className="text-lg font-bold leading-tight text-slate-900 dark:text-white">
            {t("freeTitle")}
          </h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {[t("freeFeature1"), t("freeFeature2"), t("freeFeature3"), t("freeFeature4")].map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm leading-5 text-slate-700 dark:text-slate-200">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="min-w-0">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        <Button asChild variant="outline" className="h-auto min-h-11 shrink-0 whitespace-normal py-2.5">
          <Link href="/quiz">{t("startQuizzing")}</Link>
        </Button>
      </section>
    </div>
  );
}

/** For someone who has bought Pro: a welcome right after paying, their plan otherwise. */
async function ProActive({ justPaid }: { justPaid: boolean }) {
  const t = await getTranslations("Upgrade");

  return (
    <section className="animate-result-in mx-auto w-full max-w-2xl rounded-3xl border border-emerald-300/60 bg-white/80 p-4 shadow-xl shadow-emerald-500/10 backdrop-blur-xl dark:border-emerald-400/30 dark:bg-white/5 sm:p-8">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-white shadow-lg shadow-emerald-500/20">
          {justPaid ? (
            <PartyPopper className="h-7 w-7" aria-hidden="true" />
          ) : (
            <Check className="h-7 w-7" aria-hidden="true" />
          )}
        </span>
        <h1 className="mt-3 text-balance text-2xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {justPaid ? t("welcomeToPro") : t("activeTitle")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300">
          {justPaid ? t("accountUpgraded") : t("activeText")}
        </p>
      </div>

      <ProPerks figures={PERK_FIGURES} className="mt-5 sm:grid-cols-2 sm:gap-x-6" />

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Button asChild className={`sheen ${CTA}`}>
          <Link href="/quiz">{t("createQuiz")}</Link>
        </Button>
        <Button asChild variant="outline" className={CTA}>
          <Link href="/dashboard">{t("goToDashboard")}</Link>
        </Button>
      </div>
    </section>
  );
}
