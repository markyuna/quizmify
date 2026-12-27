"use client";

import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { CircleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

type TermsCheckboxProps = {
  id: string;
  inputRef: Ref<HTMLInputElement>;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Said when the buyer tried to pay without ticking the box. */
  error: string | null;
  /** For a card that is dark in both themes. */
  onDark?: boolean;
  /** What the buyer accepts, with a link to the terms of sale. */
  children: ReactNode;
};

/** What has to be accepted before a payment, for Pro and for the Neuron packs. */
export default function TermsCheckbox({
  id,
  inputRef,
  checked,
  onCheckedChange,
  error,
  onDark = false,
  children,
}: TermsCheckboxProps) {
  const errorId = `${id}-error`;
  const blockRef = useRef<HTMLDivElement>(null);

  // Focusing the box only brings the box itself on screen, not the message
  // under it, which on a phone stayed below the fold.
  const reveal = () => blockRef.current?.scrollIntoView({ block: "nearest" });
  useEffect(() => {
    if (error) reveal();
  }, [error]);

  return (
    <div ref={blockRef} className="scroll-my-24">
      <label
        className={cn(
          "flex cursor-pointer items-start gap-3 rounded-2xl border p-3 text-xs leading-5 transition-colors",
          onDark
            ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
            : "border-slate-200 bg-white/60 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10",
          error && (onDark ? "border-amber-300" : "border-amber-500 dark:border-amber-300")
        )}
      >
        <input
          ref={inputRef}
          type="checkbox"
          checked={checked}
          onChange={(event) => onCheckedChange(event.target.checked)}
          onFocus={error ? reveal : undefined}
          aria-invalid={error !== null}
          aria-describedby={error ? errorId : undefined}
          className={cn("mt-0.5 h-5 w-5 shrink-0", onDark ? "accent-violet-500" : "accent-violet-600 dark:accent-violet-500")}
        />
        <span className="min-w-0 text-pretty">{children}</span>
      </label>
      {error && <CheckoutError id={errorId} onDark={onDark} message={error} />}
    </div>
  );
}

export function CheckoutError({ id, message, onDark = false }: { id?: string; message: string; onDark?: boolean }) {
  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "animate-answer-shake mt-3 flex items-start gap-2 text-sm font-medium leading-5",
        onDark ? "text-amber-200" : "text-amber-800 dark:text-amber-200"
      )}
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 text-pretty">{message}</span>
    </p>
  );
}
