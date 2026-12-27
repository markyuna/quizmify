"use client";

import * as React from "react";
import { useInView, useReducedMotion, animate } from "framer-motion";

type CountUpProps = {
  value: number;
  prefix?: string;
  duration?: number;
  className?: string;
  /** Doesn't wait to be scrolled into view: near the top edge it may never count as such. */
  immediate?: boolean;
};

/**
 * Animates from 0 to `value` once the element scrolls into view, then from the
 * figure shown to each new `value`, or jumps straight there if the OS has
 * prefers-reduced-motion enabled. Always starts at 0, as on the server, which
 * can't know that preference: anything else breaks hydration.
 */
export default function CountUp({ value, prefix = "", duration = 1.2, className, immediate = false }: CountUpProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const shown = React.useRef(0);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" }) || immediate;
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!isInView) return;

    if (shouldReduceMotion) {
      shown.current = value;
      setDisplay(value);
      return;
    }

    const controls = animate(shown.current, value, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => {
        shown.current = latest;
        setDisplay(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [isInView, shouldReduceMotion, value, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
    </span>
  );
}
