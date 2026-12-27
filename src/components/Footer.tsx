import { getTranslations } from "next-intl/server";

import Link from "@/components/LocaleLink";
import { cn } from "@/lib/utils";

export default async function Footer() {
  const t = await getTranslations("Footer");

  const groups = [
    {
      key: "play",
      links: [
        { href: "/games", label: t("games") },
        { href: "/categories", label: t("categories") },
        { href: "/daily-challenge", label: t("dailyChallenge") },
      ],
    },
    {
      key: "help",
      links: [
        { href: "/about", label: t("about") },
        { href: "/upgrade", label: t("pro") },
        { href: "/contact", label: t("contact") },
      ],
    },
    {
      key: "legal",
      links: [
        { href: "/mentions-legales", label: t("mentionsLegales") },
        { href: "/confidentialite", label: t("confidentialite") },
        { href: "/cgu-cgv", label: t("cguCgv") },
      ],
    },
  ] as const;

  return (
    <footer className="border-t border-slate-200/80 pb-4 pt-5 dark:border-white/10 sm:pt-6">
      <div className="mx-auto max-w-7xl px-4 text-sm text-slate-600 dark:text-slate-300 sm:px-6 lg:px-8">
        <nav aria-label={t("ariaLabel")} className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
          {groups.map((group) => (
            // On phones the legal links, the longest, take the whole width.
            <div key={group.key} className={cn("min-w-0", group.key === "legal" && "col-span-2 sm:col-span-1")}>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                {t(`groups.${group.key}`)}
              </p>
              <ul className={cn("mt-1", group.key === "legal" && "flex flex-wrap gap-x-5 sm:block")}>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="inline-flex min-h-10 items-center py-1 leading-5 transition hover:text-violet-700 hover:underline hover:underline-offset-2 dark:hover:text-violet-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="mt-3 border-t border-slate-200/80 pt-3 text-xs leading-5 dark:border-white/10">
          &copy; {new Date().getFullYear()} {t("rights")}
        </p>
      </div>
    </footer>
  );
}
