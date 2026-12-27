"use client";

import * as React from "react";
import Link, { useLinkStatus } from "next/link";

import { cn } from "@/lib/utils";

type TopicFilterProps = {
  label: string;
  /** "All topics" first. */
  items: { key: string; label: string; href: string }[];
  activeKey: string;
};

function ChipLabel({ children }: { children: string }) {
  const { pending } = useLinkStatus();
  return <span className={cn(pending && "animate-pulse motion-reduce:animate-none")}>{children}</span>;
}

/** One row of topics that scrolls sideways, opened at the chosen one. */
export default function TopicFilter({ label, items, activeKey }: TopicFilterProps) {
  const rowRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const row = rowRef.current;
    const active = row?.querySelector<HTMLElement>("[aria-current]");
    if (!row || !active) return;
    // Not scrollIntoView(): that could move the page as well.
    row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2 });
  }, [activeKey]);

  return (
    <nav
      ref={rowRef}
      aria-label={label}
      className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 sm:pb-2 sm:[scrollbar-width:thin]"
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          prefetch={false}
          scroll={false}
          aria-current={item.key === activeKey ? "true" : undefined}
          className={cn(
            "inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition active:scale-95",
            item.key === activeKey
              ? "border-violet-600 bg-violet-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-violet-500/15"
          )}
        >
          <ChipLabel>{item.label}</ChipLabel>
        </Link>
      ))}
    </nav>
  );
}
