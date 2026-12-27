import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type SettingSwitchProps = {
  icon: LucideIcon;
  iconClassName?: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  /** Off when there is nothing to switch here, e.g. notifications the browser blocks. */
  showSwitch?: boolean;
  onChange: (checked: boolean) => void;
};

/** One on/off setting: the whole row is the switch. */
export default function SettingSwitch({
  icon: Icon,
  iconClassName,
  label,
  description,
  checked,
  disabled,
  showSwitch = true,
  onChange,
}: SettingSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-14 w-full items-center gap-3 py-2 text-left disabled:cursor-default"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
        <Icon className={cn("h-5 w-5", iconClassName)} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-5 text-slate-900 dark:text-white">{label}</span>
        <span className="block text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">{description}</span>
      </span>
      {showSwitch && (
        <span
          aria-hidden="true"
          className={cn(
            "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200",
            checked ? "bg-violet-600" : "bg-slate-400 dark:bg-white/25"
          )}
        >
          <span
            className={cn(
              "absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200",
              checked && "translate-x-5"
            )}
          />
        </span>
      )}
    </button>
  );
}
