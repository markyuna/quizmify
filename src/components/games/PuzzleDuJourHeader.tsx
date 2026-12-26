import { useTranslations } from "next-intl";

import GameStartHeader, { GAME_ICON_CLASS } from "./GameStartHeader";

/**
 * Header of the Puzzle du Jour start screen: the word "Puzzle" with each
 * letter in a Quizmify brand colour, next to a bouncing jigsaw piece.
 */

function PuzzlePieceIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      role="presentation"
      aria-hidden="true"
      className={GAME_ICON_CLASS}
    >
      <defs>
        <linearGradient id="pdj-header-piece" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8b5cf6" />
          <stop offset="0.5" stopColor="#06b6d4" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <path
        fill="url(#pdj-header-piece)"
        d="M11.25 5.337c0-.355-.186-.676-.401-.959a1.647 1.647 0 0 1-.349-1.003c0-1.036 1.007-1.875 2.25-1.875S15 2.34 15 3.375c0 .369-.128.713-.349 1.003-.215.283-.401.604-.401.959 0 .332.278.598.61.578 1.91-.114 3.79-.342 5.632-.676a.75.75 0 0 1 .878.645 49.17 49.17 0 0 1 .376 5.452.657.657 0 0 1-.66.664c-.354 0-.675-.186-.958-.401a1.647 1.647 0 0 0-1.003-.349c-1.035 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401.31 0 .557.262.534.571a48.774 48.774 0 0 1-.595 4.845.75.75 0 0 1-.61.61c-1.61.29-3.244.472-4.899.535a.657.657 0 0 1-.686-.664c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.035-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959a.656.656 0 0 1-.663.686 48.99 48.99 0 0 1-4.899-.535.75.75 0 0 1-.61-.61 48.774 48.774 0 0 1-.595-4.845.657.657 0 0 1 .534-.571c.355 0 .676.186.959.401.29.221.634.349 1.003.349 1.036 0 1.875-1.007 1.875-2.25s-.84-2.25-1.875-2.25c-.369 0-.713.128-1.003.349-.283.215-.604.401-.959.401a.657.657 0 0 1-.66-.664 49.17 49.17 0 0 1 .376-5.452.75.75 0 0 1 .878-.645c1.841.334 3.721.562 5.632.676.332.02.61-.246.61-.578Z"
      />
    </svg>
  );
}

export default function PuzzleDuJourHeader() {
  const t = useTranslations("PuzzleDuJour");
  return <GameStartHeader icon={<PuzzlePieceIcon />} title={t("headerTitle")} description={t("description")} />;
}
