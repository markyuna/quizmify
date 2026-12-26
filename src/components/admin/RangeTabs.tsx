import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { ADMIN_RANGES, type AdminRange } from "@/lib/adminStats/range";
import { cn } from "@/lib/utils";

/** Period picker for the server-rendered admin pages: plain links. */
export default async function RangeTabs({
  value,
  hrefFor,
  ranges = ADMIN_RANGES,
}: {
  value: AdminRange;
  hrefFor: (range: AdminRange) => string;
  ranges?: readonly AdminRange[];
}) {
  const t = await getTranslations("Admin");

  return (
    <nav
      aria-label={t("rangeLabel")}
      className="flex w-fit max-w-full overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1 dark:border-white/10 dark:bg-white/5"
    >
      {ranges.map((range) => (
        <Link
          key={range}
          href={hrefFor(range)}
          replace
          scroll={false}
          aria-current={range === value ? "true" : undefined}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-violet-500/50",
            range === value
              ? "bg-violet-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
          )}
        >
          {t(`ranges.${range}`)}
        </Link>
      ))}
    </nav>
  );
}
