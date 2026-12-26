import { useTranslations } from "next-intl";

import GameStartHeader, { GAME_ICON_CLASS } from "./GameStartHeader";

/**
 * Header of the Morpion start screen: the title in Quizmify brand colours
 * next to a bouncing mini board.
 */

function BoardIcon() {
  return (
    <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true" className={GAME_ICON_CLASS}>
      <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#94a3b8" fillOpacity="0.22" />
      <path
        d="M9 4v16M15 4v16M4 9h16M4 15h16"
        stroke="#94a3b8"
        strokeOpacity="0.8"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <g fill="none" strokeWidth="1.5" strokeLinecap="round">
        <path d="M4.7 4.7l2.6 2.6M7.3 4.7L4.7 7.3" stroke="#ff6b6b" />
        <path d="M16.7 16.7l2.6 2.6M19.3 16.7l-2.6 2.6" stroke="#ff6b6b" />
        <circle cx="12" cy="12" r="1.8" stroke="#8b5cf6" />
        <circle cx="18" cy="6" r="1.8" stroke="#06b6d4" />
      </g>
    </svg>
  );
}

export default function MorpionHeader() {
  const t = useTranslations("MorpionPage");
  return <GameStartHeader icon={<BoardIcon />} title={t("title")} description={t("description")} />;
}
