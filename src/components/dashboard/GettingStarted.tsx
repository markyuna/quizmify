import Link from "@/components/LocaleLink";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Check } from "lucide-react";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { PERSONALITY_BONUS_AMOUNT } from "@/lib/neurons";
import { REFERRAL_REWARD_DAYS } from "@/lib/premium";
import { cn } from "@/lib/utils";

/** What a brand-new account sees in place of a page of zeros. */
export default async function GettingStarted({ hasMascot }: { hasMascot: boolean }) {
  const t = await getTranslations("Dashboard");

  const steps = [
    { key: "quiz", title: t("stepQuizTitle"), body: t("stepQuizBody"), href: "/quiz", done: false },
    {
      key: "mascot",
      title: t("stepMascotTitle"),
      body: t("stepMascotBody", { neurons: PERSONALITY_BONUS_AMOUNT }),
      href: "/quel-animal-es-tu",
      done: hasMascot,
    },
    {
      key: "friend",
      title: t("stepFriendTitle"),
      body: t("stepFriendBody", { days: REFERRAL_REWARD_DAYS }),
      href: "/referrals",
      done: false,
    },
  ];

  return (
    <ol className="grid gap-2 sm:gap-3 md:grid-cols-3">
      {steps.map((step, index) => (
        <li key={step.key}>
          <Link
            href={step.href}
            className={cn("card-lift sheen group flex h-full items-center gap-3 p-3 sm:p-4", DASHBOARD_CARD)}
          >
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-black text-white",
                step.done ? "bg-emerald-600" : "bg-gradient-to-br from-violet-600 to-fuchsia-600"
              )}
            >
              {step.done ? (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">{t("stepDone")}</span>
                </>
              ) : (
                index + 1
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold leading-5 text-slate-900 dark:text-white">{step.title}</span>
              <span className="mt-0.5 block text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">
                {step.body}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-slate-400 transition-transform motion-safe:group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ol>
  );
}
