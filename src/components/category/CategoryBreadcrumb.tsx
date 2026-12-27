import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";

import Link from "@/components/LocaleLink";

const linkClass =
  "-my-2.5 inline-flex min-h-10 items-center font-medium hover:text-violet-700 dark:hover:text-violet-300";

/** Home › Categories, plus the category's name on its own page. */
export default async function CategoryBreadcrumb({ name }: { name?: string }) {
  const t = await getTranslations("CategoryBreadcrumb");
  const current = "font-semibold text-slate-900 dark:text-white";

  return (
    <nav aria-label={t("ariaLabel")} className="mb-3 text-sm text-slate-600 dark:text-slate-300">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <li>
          <Link href="/" className={linkClass}>
            {t("home")}
          </Link>
        </li>
        <li className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {name ? (
            <Link href="/categories" className={linkClass}>
              {t("categories")}
            </Link>
          ) : (
            <span aria-current="page" className={current}>
              {t("categories")}
            </span>
          )}
        </li>
        {name && (
          <li className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span aria-current="page" className={current}>
              {name}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
