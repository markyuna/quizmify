import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type AuthCardProps = {
  title: string;
  subtitle: string;
  /** For a card that reports something instead of asking for it. */
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
};

/** The card of every account page. */
export function AuthCard({ title, subtitle, icon: Icon, children, className }: AuthCardProps) {
  return (
    <section
      className={cn(
        "animate-result-in rounded-3xl border border-slate-200/80 bg-white/80 p-4 shadow-xl shadow-violet-500/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-none sm:p-6",
        className
      )}
    >
      {Icon && (
        <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
      )}
      <h1 className="text-balance text-center text-2xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
        {title}
      </h1>
      <p className="mt-1 text-pretty text-center text-sm leading-5 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
        {subtitle}
      </p>
      {children}
    </section>
  );
}

export type AuthSwitchProps = { question: string; label: string; href: string };

/** The way to another account page, for someone who came to the wrong one. */
export function AuthSwitch({ question, label, href }: AuthSwitchProps) {
  return (
    <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-300">
      {question}{" "}
      <Link href={href} className="inline-block py-1 font-semibold text-violet-700 hover:underline dark:text-violet-300">
        {label}
      </Link>
    </p>
  );
}
