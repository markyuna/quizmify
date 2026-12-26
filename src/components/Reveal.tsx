"use client";

import * as React from "react";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Reveal the direct children one after another instead of the block. */
  stagger?: boolean;
};

/**
 * Fades a block in the first time it scrolls into view (styles in
 * globals.css). The server HTML is always visible: only blocks that start
 * below the fold are hidden, after hydration, so nothing on screen flashes
 * and the content never depends on JavaScript to be readable. The attribute
 * is written straight to the DOM because React has no need to know about it.
 */
export default function Reveal({ children, className, stagger = false }: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={className} data-reveal-stagger={stagger ? "" : undefined}>
      {children}
    </div>
  );
}
