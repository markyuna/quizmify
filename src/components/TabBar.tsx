import Link from "next/link";

import { cn } from "@/lib/utils";

type TabBarProps = {
  /** Each tab is its own address, so it can be linked to and reloaded. */
  items: { key: string; label: string; href: string }[];
  activeKey: string;
  ariaLabel: string;
};

export default function TabBar({ items, activeKey, ariaLabel }: TabBarProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl border border-slate-200/80 bg-white/80 p-1 dark:border-white/10 dark:bg-white/5"
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-center rounded-xl px-3 text-center text-sm font-bold leading-tight transition active:scale-[0.98]",
              active
                ? "bg-violet-600 text-white shadow-sm"
                : "text-slate-700 hover:bg-violet-50 dark:text-slate-200 dark:hover:bg-violet-500/15"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
