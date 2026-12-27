import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type PlayerPageHeaderProps = {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  subtitle?: ReactNode;
};

/** Title of the player's own pages, and of the contact, legal and about pages. */
export default function PlayerPageHeader({ icon: Icon, iconClassName, title, subtitle }: PlayerPageHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", iconClassName)}>
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h1 className="text-balance text-2xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{subtitle}</p>}
      </div>
    </header>
  );
}
