import { cn } from "@/lib/utils";

type QuizProgressProps = {
  label: string;
  questionIndex: number;
  totalQuestions: number;
  /** One entry per answered question, in question order. */
  results: (boolean | undefined)[];
};

/** One segment per question: green or red once answered, coloured for the current one. */
export default function QuizProgress({ label, questionIndex, totalQuestions, results }: QuizProgressProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={totalQuestions}
      aria-valuenow={questionIndex + 1}
      className="flex gap-1"
    >
      {Array.from({ length: totalQuestions }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-1.5 min-w-0 flex-1 rounded-full transition-colors duration-300",
            results[index] === true
              ? "bg-emerald-500"
              : results[index] === false
                ? "bg-rose-500"
                : index === questionIndex
                  ? "bg-gradient-to-r from-violet-500 to-cyan-500"
                  : "bg-slate-200 dark:bg-white/10"
          )}
        />
      ))}
    </div>
  );
}
