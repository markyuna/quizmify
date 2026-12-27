import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
};

/** Page number from the address: anything that isn't one is the first page. */
export function parsePage(value: string | string[] | undefined): number {
  const page = typeof value === "string" ? Number.parseInt(value, 10) : NaN;
  return page > 0 ? Math.min(page, 100_000) : 1;
}

/** Previous and next, each a link. Nothing with a single page. */
export default async function Pagination({ page, totalPages, hrefForPage }: PaginationProps) {
  if (totalPages <= 1) return null;
  const t = await getTranslations("Pagination");

  const step = (target: number, label: string, Icon: typeof ChevronLeft) => {
    const className = cn(buttonVariants({ variant: "outline", size: "icon" }), "shrink-0");
    return target < 1 || target > totalPages ? (
      <span aria-hidden="true" className={cn(className, "pointer-events-none opacity-40")}>
        <Icon className="h-5 w-5" />
      </span>
    ) : (
      <Link href={hrefForPage(target)} aria-label={label} className={className}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </Link>
    );
  };

  return (
    <nav aria-label={t("label")} className="flex items-center justify-center gap-4 pt-1">
      {step(page - 1, t("previous"), ChevronLeft)}
      <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
        {t("pageOf", { page, total: totalPages })}
      </span>
      {step(page + 1, t("next"), ChevronRight)}
    </nav>
  );
}
