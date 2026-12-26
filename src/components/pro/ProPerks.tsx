import { FileDown, Flame, Gamepad2, Infinity as InfinityIcon, Palette, Puzzle, Shapes, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * What Pro really gives, each one backed by a check in the code. Keep it that
 * way: never list here something the app doesn't do.
 */
const PERKS = [
  { key: "levels", icon: InfinityIcon }, // isUserAtFreeLimit(), getEffectiveLevel()
  { key: "dailyGame", icon: Gamepad2 }, // UserDailyFreeGame
  { key: "puzzle", icon: Puzzle }, // PUZZLE_DU_JOUR_DAILY_LIMIT
  { key: "puzzleMode", icon: Shapes }, // puzzleMode in /api/game
  { key: "pdf", icon: FileDown }, // quiz and certificate exports
  { key: "streak", icon: Flame }, // STREAK_PROTECTIONS_PER_MONTH
  { key: "avatar", icon: Palette }, // AVATAR_SKINS
] as const satisfies readonly { key: string; icon: LucideIcon }[];

export type ProPerkFigures = { level: number; puzzles: number; protections: number };

type ProPerksProps = {
  /** Adds a line of detail under each perk, with these figures in it. */
  figures?: ProPerkFigures;
  /** For a card that is dark in both themes. */
  onDark?: boolean;
  className?: string;
};

export default function ProPerks({ figures, onDark = false, className }: ProPerksProps) {
  const t = useTranslations("Upgrade");

  return (
    <ul className={cn("grid gap-3", className)}>
      {PERKS.map(({ key, icon: Icon }) => (
        <li key={key} className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
              onDark ? "bg-white/10 text-cyan-300" : "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300"
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className={cn("min-w-0", !figures && "self-center")}>
            <span
              className={cn(
                "block text-pretty text-sm font-semibold leading-5",
                onDark ? "text-white" : "text-slate-900 dark:text-white"
              )}
            >
              {t(`perks.${key}.title`)}
            </span>
            {figures && (
              <span
                className={cn(
                  "block text-pretty text-sm leading-5",
                  onDark ? "text-white/70" : "text-slate-600 dark:text-slate-300"
                )}
              >
                {t(`perks.${key}.text`, figures)}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
