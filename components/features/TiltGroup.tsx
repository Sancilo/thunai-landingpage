"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One delegated pointer listener tilts whichever card is under a mouse pointer.
 * Touch devices and reduced-motion visitors get no tilt (and no listener).
 */
export function TiltGroup({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let active: HTMLElement | null = null;
    const reset = (el: HTMLElement) => { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); };
    const move = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(".fx");
      if (active && active !== card) reset(active);
      active = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    };
    const leave = () => { if (active) reset(active); active = null; };
    list.addEventListener("pointermove", move, { passive: true });
    list.addEventListener("pointerleave", leave);
    return () => { list.removeEventListener("pointermove", move); list.removeEventListener("pointerleave", leave); };
  }, []);

  return <ul ref={ref} className={className}>{children}</ul>;
}
