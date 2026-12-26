"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChartNoAxesCombined, Filter, Gamepad2, TriangleAlert, Users } from "lucide-react";

import { cn } from "@/lib/utils";

/** One entry per admin section -- add new ones here. */
const SECTIONS = [
  { href: "/admin/traffic", labelKey: "traffic", icon: ChartNoAxesCombined },
  { href: "/admin/funnel", labelKey: "funnel", icon: Filter },
  { href: "/admin/games", labelKey: "games", icon: Gamepad2 },
  { href: "/admin/users", labelKey: "users", icon: Users },
  { href: "/admin/errors", labelKey: "errors", icon: TriangleAlert },
] as const;

export default function AdminNav() {
  const t = useTranslations("Admin");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")} className="flex flex-wrap gap-1">
      {SECTIONS.map(({ href, labelKey, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
              active
                ? "bg-violet-600 text-white"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
            )}
          >
            <Icon className="h-4 w-4" />
            {t(labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
