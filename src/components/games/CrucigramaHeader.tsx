import { useTranslations } from "next-intl";

import GameStartHeader, { GAME_ICON_CLASS } from "./GameStartHeader";

/**
 * Header of the Crucigrama start screen: the title in Quizmify brand colours
 * next to a bouncing mini crossword grid.
 */

// 3x3 grid; three cells filled with the same three stops as the CTA button's
// violet -> fuchsia -> cyan gradient, the rest a theme-neutral translucent
// slate so the icon reads in both light and dark.
const GRID_OFFSET = 1.5;
const GRID_CELL = 6.5;
const GRID_GAP = 1.25;
const GRID_CELLS = [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => ({ row, col })));
const FILLED_CELLS: Record<string, string> = {
  "0,0": "#8b5cf6",
  "1,1": "#06b6d4",
  "2,2": "#ec4899",
};

function CrosswordGridIcon() {
  const pos = (i: number) => GRID_OFFSET + i * (GRID_CELL + GRID_GAP);

  return (
    <svg
      viewBox="0 0 24 24"
      role="presentation"
      aria-hidden="true"
      className={GAME_ICON_CLASS}
    >
      {GRID_CELLS.map(({ row, col }) => {
        const fill = FILLED_CELLS[`${row},${col}`];
        return (
          <rect
            key={`${row}-${col}`}
            x={pos(col)}
            y={pos(row)}
            width={GRID_CELL}
            height={GRID_CELL}
            rx="1.25"
            fill={fill ?? "#94a3b8"}
            fillOpacity={fill ? 1 : 0.25}
          />
        );
      })}
    </svg>
  );
}

export default function CrucigramaHeader() {
  const t = useTranslations("CrucigramaPage");
  return <GameStartHeader icon={<CrosswordGridIcon />} title={t("title")} description={t("description")} />;
}
