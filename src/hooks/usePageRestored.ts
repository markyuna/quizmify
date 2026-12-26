"use client";

import { useEffect, useRef } from "react";

/**
 * Runs `onRestored` when the browser brings this page back from its
 * back/forward cache. It comes back exactly as it was left, so a button that
 * had sent the visitor to another site (Stripe, Google) would still be
 * showing "redirecting…", disabled, when they press Back.
 */
export function usePageRestored(onRestored: () => void) {
  const callback = useRef(onRestored);

  useEffect(() => {
    callback.current = onRestored;
  });

  useEffect(() => {
    const handle = (event: PageTransitionEvent) => {
      if (event.persisted) callback.current();
    };
    window.addEventListener("pageshow", handle);
    return () => window.removeEventListener("pageshow", handle);
  }, []);
}
