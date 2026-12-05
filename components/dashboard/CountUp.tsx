"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Counts up once when scrolled into view. Server-rendered with the final value. */
export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || !ref.current || reduce) return;
    const c = animate(0, to, {
      duration: 1.2, ease: [0.22, 0.8, 0.24, 1],
      onUpdate: v => { if (ref.current) ref.current.textContent = String(Math.round(v)); },
    });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>{to}</span>;
}
