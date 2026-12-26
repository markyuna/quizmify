import { useTranslations } from "next-intl";

import { MAX_QUESTIONS } from "@/lib/akinator/config";

import GameStartHeader, { GAME_ICON_CLASS } from "./GameStartHeader";

/**
 * Header of the Akinator start screen: the title in Quizmify brand colours
 * next to a bouncing crystal ball.
 */

function CrystalBallIcon() {
  return (
    <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true" className={GAME_ICON_CLASS}>
      <defs>
        <linearGradient id="akinator-header-orb" x1="3" y1="2" x2="21" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8b5cf6" />
          <stop offset="0.5" stopColor="#06b6d4" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <path d="M7.2 22h9.6l-1.4-3.4H8.6z" fill="#f59e0b" />
      <circle cx="12" cy="10.5" r="8.5" fill="url(#akinator-header-orb)" />
      <path
        d="M9.4 8.3c0-1.4 1.1-2.5 2.6-2.5s2.6 1 2.6 2.4c0 1-.6 1.6-1.4 2.1-.8.5-1.2.9-1.2 1.8"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="14.7" r="1" fill="#fff" />
    </svg>
  );
}

export default function AkinatorHeader() {
  const t = useTranslations("AkinatorPage");
  return (
    <GameStartHeader
      icon={<CrystalBallIcon />}
      title={t("title")}
      description={t("description", { questions: MAX_QUESTIONS })}
    />
  );
}
