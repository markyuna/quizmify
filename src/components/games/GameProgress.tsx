import { cn } from "@/lib/utils";

type GameProgressProps = {
  value: number;
  max: number;
  /** What the bar counts, for screen readers ("Question 3 / 20"). */
  label: string;
  className?: string;
};

/** Thin progress bar shared by the game boards. */
export default function GameProgress({ value, max, label, className }: GameProgressProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10", className)}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 transition-[width] duration-500 ease-out motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
