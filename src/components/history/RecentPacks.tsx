import { getTranslations } from "next-intl/server";

import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import PackReturnButton from "@/components/history/PackReturnButton";
import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";
import { getRecentPacks } from "@/lib/neurons/refunds";
import { formatPrice } from "@/lib/proPrice";
import { cn } from "@/lib/utils";

/** Packs the player can still return. Nothing when there is none. */
export default async function RecentPacks({ userId, timeZone }: { userId: string; timeZone: string | undefined }) {
  const packs = await getRecentPacks(prisma, userId);
  if (packs.length === 0) return null;

  const [t, locale] = await Promise.all([getTranslations("PackReturns"), getRequestLocale()]);
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone });
  // The deadline is the midnight that ends the last day, in UTC.
  const lastDay = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });

  return (
    <section aria-labelledby="recent-packs" className={cn("space-y-3 p-3 sm:p-4", DASHBOARD_CARD)}>
      <h2 id="recent-packs" className="px-1 text-base font-bold leading-tight text-slate-900 dark:text-white">
        {t("title")}
      </h2>
      <ul className="space-y-2">
        {packs.map((pack) => {
          const price = formatPrice(pack, locale);
          return (
            <li
              key={pack.id}
              className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 p-3 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-5 text-slate-900 dark:text-white">
                  {t("pack", { neurons: pack.neurons, price })}
                </p>
                <p className="text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">
                  {t("boughtOn", { date: day.format(pack.boughtAt) })}
                  {" · "}
                  {pack.state === "returnable"
                    ? t("until", { date: lastDay.format(new Date(pack.deadline.getTime() - 1)) })
                    : t(pack.state === "used" ? "used" : "pending")}
                </p>
              </div>
              {pack.state !== "used" && (
                <PackReturnButton
                  purchaseId={pack.id}
                  neurons={pack.neurons}
                  price={price}
                  retry={pack.state === "pending"}
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
