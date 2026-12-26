import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One brand colour per letter of a game title; wraps on longer words. */
export const LETTER_COLORS = ["#8b5cf6", "#06b6d4", "#ff6b6b", "#ec4899", "#10b981", "#f59e0b"];

/** Size and bounce shared by the little drawing next to every game title. */
export const GAME_ICON_CLASS = "animate-puzzle-bounce h-12 w-12 shrink-0 drop-shadow-sm sm:h-16 sm:w-16";

type GameStartHeaderProps = {
  icon: ReactNode;
  title: string;
  /** The part of the title spelled in brand colours. Defaults to all of it. */
  brandWord?: string;
  description: string;
};

/**
 * Top of every game's start screen: a bouncing drawing, the title with its
 * brand word in Quizmify colours, and one line saying what the game is.
 * Presentational only, so it renders in Server and Client trees alike.
 */
export default function GameStartHeader({ icon, title, brandWord = title, description }: GameStartHeaderProps) {
  const start = title.toLowerCase().indexOf(brandWord.toLowerCase());
  const before = start >= 0 ? title.slice(0, start) : title;
  const word = start >= 0 ? title.slice(start, start + brandWord.length) : "";
  const after = start >= 0 ? title.slice(start + brandWord.length) : "";
  let colourIndex = 0;

  return (
    <header className="text-center">
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        {icon}
        <h1
          className={cn(
            "min-w-0 text-balance font-black leading-tight tracking-tight text-slate-900 dark:text-white",
            title.length > 10 ? "text-3xl sm:text-5xl" : "text-4xl sm:text-6xl"
          )}
        >
          <span className="sr-only">{title}</span>
          <span aria-hidden="true">
            {before}
            {[...word].map((char, index) =>
              char.trim() ? (
                <span key={index} style={{ color: LETTER_COLORS[colourIndex++ % LETTER_COLORS.length] }}>
                  {char}
                </span>
              ) : (
                char
              )
            )}
            {after}
          </span>
        </h1>
      </div>
      <p className="mx-auto mt-2 max-w-md text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300 sm:mt-3 sm:text-base">
        {description}
      </p>
    </header>
  );
}
