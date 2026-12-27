"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { scrollsByItself } from "@/lib/pageScroll";

/** How long going back may take to bring a page and its streamed parts. */
const RESTORE_LIMIT_MS = 3000;
/** Going back to the same page with another query: time for it to be drawn. */
const RESTORE_MIN_MS = 400;

function currentAddress(): string {
  return window.location.pathname + window.location.search + window.location.hash;
}

function isTyping(): boolean {
  return document.activeElement?.matches("input, textarea, select, [contenteditable]") ?? false;
}

/**
 * Holds the page below the header. In a browser it is a plain box and the
 * document scrolls. In the home-screen app on iPhone and iPad (`app-shell`
 * variant, globals.css) this box scrolls instead and the document never moves:
 * iOS can leave everything pinned to the screen behind when the document
 * scrolls, so the bottom nav ended up in the middle of the page.
 *
 * Browsers only remember the document's position, so this also puts the page
 * back where it was after going back or forward.
 */
export default function PageScroller({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = React.useRef<HTMLDivElement>(null);
  const drawnPathname = React.useRef<string | null>(null);

  React.useEffect(() => {
    drawnPathname.current = window.location.pathname;
  }, [pathname]);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || !scrollsByItself(element)) return;

    const positions = new Map<string, number>();
    let frame = 0;

    const savePosition = () => {
      if (!frame) positions.set(currentAddress(), element.scrollTop);
    };

    const stopRestoring = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const restorePosition = (event: PopStateEvent) => {
      // A tap on an "#anchor" link fires this event too, without a state.
      if (event.state === null) return;
      stopRestoring();
      const target = positions.get(currentAddress()) ?? 0;
      const startedAt = performance.now();
      const step = () => {
        const elapsed = performance.now() - startedAt;
        const isDrawn = drawnPathname.current === window.location.pathname;
        if (isDrawn) element.scrollTop = target;
        const isThere = isDrawn && Math.abs(element.scrollTop - target) <= 1 && elapsed >= RESTORE_MIN_MS;
        if (isThere || elapsed >= RESTORE_LIMIT_MS) stopRestoring();
        else frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    // The keyboard pushes the whole document up to show the field being typed
    // in, and iOS doesn't always bring it back down.
    let settleTimer = 0;
    const settleDocument = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (!isTyping()) window.scrollTo(0, 0);
      }, 100);
    };

    element.addEventListener("scroll", savePosition, { passive: true });
    element.addEventListener("touchstart", stopRestoring, { passive: true });
    window.addEventListener("popstate", restorePosition);
    document.addEventListener("focusout", settleDocument);
    return () => {
      stopRestoring();
      window.clearTimeout(settleTimer);
      element.removeEventListener("scroll", savePosition);
      element.removeEventListener("touchstart", stopRestoring);
      window.removeEventListener("popstate", restorePosition);
      document.removeEventListener("focusout", settleDocument);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-page-scroll
      className="flex flex-1 flex-col app-shell:min-h-0 app-shell:overflow-y-auto app-shell:overflow-x-hidden"
    >
      {/* The room for what is pinned to the bottom edge goes on an inner box
          that never shrinks, so it always counts as part of the scroll. */}
      <div className="flex flex-[1_0_auto] flex-col pb-[calc(var(--app-nav-height)+var(--bottom-bar-height))]">
        {children}
      </div>
    </div>
  );
}
