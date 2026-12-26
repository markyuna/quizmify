"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

type ExpandableListProps = {
  items: { id: string; node: React.ReactNode }[];
  /** How many show before "Show all" is pressed. */
  limit: number;
  className?: string;
};

export default function ExpandableList({ items, limit, className }: ExpandableListProps) {
  const t = useTranslations("Dashboard");
  const [expanded, setExpanded] = React.useState(false);
  const visible = expanded ? items : items.slice(0, limit);

  return (
    <>
      <ul className={className}>
        {visible.map((item) => (
          <li key={item.id} className="min-w-0">
            {item.node}
          </li>
        ))}
      </ul>
      {items.length > limit && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="mt-2 w-full rounded-xl px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 active:scale-[0.98] dark:text-violet-300 dark:hover:bg-violet-500/15"
        >
          {expanded ? t("showLess") : t("showAll", { count: items.length })}
        </button>
      )}
    </>
  );
}
