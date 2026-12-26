import Link from "@/components/LocaleLink";
import { ArrowRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  subtitle?: string;
  /** "See all" link, kept on the title's row so it costs no extra height. */
  action?: { href: string; label: string };
};

/** Title row shared by every homepage section, so they all align the same. */
export default function SectionHeading({
  id,
  icon: Icon,
  iconClassName,
  title,
  subtitle,
  action,
}: SectionHeadingProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2
          id={id}
          className="flex items-center gap-2 text-lg font-bold leading-tight text-slate-900 dark:text-white md:text-2xl"
        >
          <Icon
            className={cn("h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400 md:h-6 md:w-6", iconClassName)}
            aria-hidden="true"
          />
          <span className="min-w-0 text-balance">{title}</span>
        </h2>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{subtitle}</p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          aria-label={`${action.label} – ${title}`}
          className="group inline-flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 active:scale-95 dark:text-violet-300 dark:hover:bg-violet-500/15"
        >
          {action.label}
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}
