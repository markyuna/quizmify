"use client";

import * as React from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type AuthFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: LucideIcon;
  /** A key of `Auth.errors`, as set by the schemas in src/schemas/form/auth.ts. */
  error?: string;
  hint?: string;
};

/**
 * One field of the login and register forms. The text stays at 16px on every
 * screen: below that, iOS zooms the page in when the field gets the focus.
 */
const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ label, icon: Icon, error, hint, type = "text", className, ...props }, ref) => {
    const t = useTranslations("Auth");
    const id = React.useId();
    const [revealed, setRevealed] = React.useState(false);
    const isPassword = type === "password";
    const note = error ? t(`errors.${error}`) : hint;

    return (
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
        </label>
        <div className="relative mt-1">
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <Input
            {...props}
            ref={ref}
            id={id}
            type={isPassword && revealed ? "text" : type}
            aria-invalid={error ? true : undefined}
            aria-describedby={note ? `${id}-note` : undefined}
            className={cn(
              "h-12 pl-10 text-base",
              isPassword && "pr-12",
              error && "border-red-400 focus-visible:border-red-400 focus-visible:ring-red-500/30 dark:border-red-400/70",
              className
            )}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setRevealed((value) => !value)}
              aria-label={revealed ? t("hidePassword") : t("showPassword")}
              className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-2xl text-slate-500 transition hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 active:scale-90 dark:text-slate-300 dark:hover:text-violet-300"
            >
              {revealed ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
            </button>
          )}
        </div>
        {note && (
          <p
            id={`${id}-note`}
            role={error ? "alert" : undefined}
            className={cn(
              "mt-1 text-pretty text-xs leading-4",
              error ? "font-medium text-red-600 dark:text-red-300" : "text-slate-500 dark:text-slate-400"
            )}
          >
            {note}
          </p>
        )}
      </div>
    );
  }
);
AuthField.displayName = "AuthField";

export default AuthField;
