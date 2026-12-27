import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

/** An error about the whole form, right above its button. */
export default function AuthFormAlert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="animate-answer-shake flex items-start gap-2 rounded-2xl border border-red-300/70 bg-red-50 px-3 py-2 text-sm leading-5 text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 text-pretty">{children}</span>
    </p>
  );
}
