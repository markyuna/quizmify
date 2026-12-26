import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Surface shared by every dashboard card, for the ones that need another shape. */
export const DASHBOARD_CARD =
  "rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-white/10 dark:bg-white/5";

type DashboardCardProps = {
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  /** Short figure or link on the title's row. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
};

export default function DashboardCard({ icon: Icon, iconClassName, title, aside, className, children }: DashboardCardProps) {
  return (
    <div className={cn("@container min-w-0 p-4 sm:p-5", DASHBOARD_CARD, className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2 text-base font-bold leading-tight text-slate-900 dark:text-white">
          <Icon className={cn("h-5 w-5 shrink-0", iconClassName)} aria-hidden="true" />
          {title}
        </h3>
        {aside && <div className="shrink-0 text-sm text-slate-600 dark:text-slate-300">{aside}</div>}
      </div>
      {children}
    </div>
  );
}

/** Stands in for a card while it streams in; give it roughly the card's height. */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse motion-reduce:animate-none", DASHBOARD_CARD, className)}
    />
  );
}
