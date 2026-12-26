"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check, Loader2, Sparkles } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

import type { GameAccess } from "@/hooks/useGameAccess";
import { cn } from "@/lib/utils";

import InsufficientNeuronsCta from "./InsufficientNeuronsCta";

/*
 * Pieces every game's start screen is made of, so the five of them read as
 * one product: header (GameStartHeader), a card of options, one play button.
 */

const NEURON_ICON_SRC = "/icono-neurona/neurona-hex-48.png";

export const GAME_START_CARD =
  "rounded-3xl border border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-5";

/** Column a start screen lives in. The root layout already pads the page. */
export function GameStartShell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-lg space-y-4 sm:space-y-5 sm:py-4", className)}>{children}</div>;
}

export function OptionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400", className)}>
      {children}
    </p>
  );
}

export function NeuronIcon({ size = 18 }: { size?: number }) {
  return <Image src={NEURON_ICON_SRC} alt="" width={size} height={size} className="inline-block shrink-0" />;
}

type TopicInputProps = InputHTMLAttributes<HTMLInputElement> & { id: string; label: string };

/** Free-text topic of a generated game. 16px on phones, so iOS doesn't zoom in on focus. */
export function TopicInput({ id, label, className, ...props }: TopicInputProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        className={cn(
          "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-sm",
          className
        )}
        {...props}
      />
    </div>
  );
}

// One colour per level, in order: easy, medium, hard.
const LEVEL_SELECTED = [
  "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-300",
  "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300",
  "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-300",
];

type DifficultyPickerProps<T extends string> = {
  label: string;
  /** Easy to hard. */
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  getLabel: (value: T) => string;
  /** One line under the buttons, e.g. what the chosen level means. */
  hint?: string;
  disabled?: boolean;
};

export function DifficultyPicker<T extends string>({
  label,
  options,
  value,
  onChange,
  getLabel,
  hint,
  disabled,
}: DifficultyPickerProps<T>) {
  return (
    <div role="group" aria-label={label}>
      <OptionLabel>{label}</OptionLabel>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            disabled={disabled}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "min-h-11 rounded-xl border px-2 py-2 text-sm font-semibold leading-4 transition active:scale-95 disabled:pointer-events-none motion-reduce:transition-none motion-reduce:active:scale-100",
              value === option
                ? LEVEL_SELECTED[index % LEVEL_SELECTED.length]
                : "border-slate-200 text-slate-600 hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:text-slate-300 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10"
            )}
          >
            {getLabel(option)}
          </button>
        ))}
      </div>
      {hint && <p className="mt-2 text-xs leading-4 text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

type GamePlayButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Shows a spinner and blocks a second press. */
  busy?: boolean;
};

/** The one button that starts a game, the same on every start screen. */
export function GamePlayButton({ busy, disabled, className, children, type = "button", ...props }: GamePlayButtonProps) {
  const inactive = disabled || busy;
  return (
    <button
      type={type}
      disabled={inactive}
      aria-busy={busy || undefined}
      className={cn(
        "relative flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 px-4 py-3 text-center text-base font-bold leading-5 text-white shadow-lg shadow-violet-500/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/25 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
        className
      )}
      {...props}
    >
      {!inactive && (
        <span
          aria-hidden="true"
          className="animate-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/25 motion-reduce:hidden"
        />
      )}
      {busy && <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

type GameStartCtaProps = {
  /** Access isn't known yet: a placeholder of the button's height. */
  loading: boolean;
  /** Neurons short of the price. Above 0, how to get them replaces the button. */
  missing: number;
  children: ReactNode;
};

/** Where the play button goes; holds its place while access is being read. */
export function GameStartCta({ loading, missing, children }: GameStartCtaProps) {
  const t = useTranslations("GameStart");
  if (loading) {
    return (
      <div
        role="status"
        className="h-12 animate-pulse rounded-2xl bg-slate-200/80 motion-reduce:animate-none dark:bg-white/10"
      >
        <span className="sr-only">{t("checking")}</span>
      </div>
    );
  }
  if (missing > 0) return <InsufficientNeuronsCta missing={missing} />;
  return <div className="space-y-2">{children}</div>;
}

type NeuronGameCtaProps = {
  access: GameAccess;
  /** Button text when nothing is debited (or the price isn't known). */
  label: string;
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
};

/**
 * Play button of a game paid per play: says the price on the button, the
 * player's balance under it, or that today's game is free.
 */
export function NeuronGameCta({ access, label, busy, busyLabel, disabled, type, onClick }: NeuronGameCtaProps) {
  const t = useTranslations("GameStart");
  const paying = !access.freeToday && access.balance !== null;

  return (
    <GameStartCta loading={access.loading} missing={access.missing}>
      <GamePlayButton type={type} onClick={onClick} busy={busy} disabled={disabled}>
        {busy && busyLabel ? (
          busyLabel
        ) : paying ? (
          <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5">
            {t.rich("playFor", { icon: () => <NeuronIcon />, cost: access.cost })}
          </span>
        ) : (
          <>
            <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
            {label}
          </>
        )}
      </GamePlayButton>
      {access.freeToday ? (
        <p className="flex items-center justify-center gap-1.5 text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          {t("freeToday")}
        </p>
      ) : (
        access.balance !== null && (
          <p className="flex items-center justify-center gap-1.5 text-center text-sm text-slate-500 dark:text-slate-400">
            <NeuronIcon size={16} />
            {t("balance", { balance: access.balance })}
          </p>
        )
      )}
    </GameStartCta>
  );
}
