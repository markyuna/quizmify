"use client";

import { useEffect, useRef, useState } from "react";
import LevelUpPaywallModal from "./LevelUpPaywallModal";
import { isPaywallTrigger, calculateLevel } from "@/lib/xpProgression";
import { trackEvent } from "@/lib/analytics";

type LevelUpPaywallWrapperProps = {
  userXp: number;
  isPro: boolean;
  /** Formatted, from getProPrice(). */
  price: string;
};

/**
 * Wraps the paywall modal logic. Monitors user XP and shows the
 * upgrade modal when a Free user tries to reach level 3.
 * Should be mounted once in the dashboard or main layout for authenticated users.
 */
export default function LevelUpPaywallWrapper({
  userXp,
  isPro,
  price,
}: LevelUpPaywallWrapperProps) {
  const [showModal, setShowModal] = useState(false);
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (isPro || hasShownRef.current) return;

    const currentLevel = calculateLevel(userXp);
    const nextLevel = currentLevel + 1;

    if (isPaywallTrigger(nextLevel, isPro)) {
      hasShownRef.current = true;
      // Fires once per mount, alongside the state flip -- this is the
      // impression the funnel's conversion rate is measured against.
      trackEvent("paywall_shown", { blockedAtLevel: currentLevel });
      // Use queueMicrotask to defer setState, avoiding sync setState in effect
      queueMicrotask(() => {
        setShowModal(true);
      });
    }
  }, [userXp, isPro]);

  const handleClose = () => {
    trackEvent("paywall_dismissed");
    setShowModal(false);
  };

  // The button is a link: it does the navigating.
  const handleUpgrade = () => {
    trackEvent("upgrade_clicked", { source: "level_up_paywall" });
  };

  if (isPro) return null;

  return (
    <LevelUpPaywallModal
      open={showModal}
      price={price}
      onClose={handleClose}
      onUpgrade={handleUpgrade}
    />
  );
}
