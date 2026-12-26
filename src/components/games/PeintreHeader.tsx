import { useTranslations } from "next-intl";

import GameStartHeader, { GAME_ICON_CLASS } from "./GameStartHeader";

/**
 * Header of the "Qui est le peintre?" start screen: the title with the word
 * "peintre" in Quizmify brand colours, next to a bouncing framed canvas.
 */

function FramedCanvasIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      role="presentation"
      aria-hidden="true"
      className={GAME_ICON_CLASS}
    >
      {/* frame */}
      <rect x="2" y="2" width="20" height="20" rx="2" fill="#f59e0b" />
      <rect x="4" y="4" width="16" height="16" rx="1" fill="#fdf6e3" />
      {/* three dabs of paint */}
      <circle cx="9" cy="9" r="2.4" fill="#8b5cf6" />
      <circle cx="15" cy="11" r="2.4" fill="#06b6d4" />
      <circle cx="11" cy="15.5" r="2.4" fill="#ec4899" />
    </svg>
  );
}

export default function PeintreHeader() {
  const t = useTranslations("Peintre");
  return (
    <GameStartHeader
      icon={<FramedCanvasIcon />}
      title={t("title")}
      brandWord={t("titleBrandWord")}
      description={t("description")}
    />
  );
}
