"use client";

import { m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Pose = { x: number; y: number; z: number };

type Props = {
  children: ReactNode;
  className?: string;
  /** resting rotation in degrees */
  pose?: Pose;
  /** lean gently toward the pointer (fine pointers only) */
  tilt?: boolean;
  /** slow float */
  float?: boolean;
  /** hide from assistive tech when the screen only mirrors content shown elsewhere */
  decorative?: boolean;
};

const EDGE_LAYERS = 12; // stacked frame layers give the phone real thickness in 3D

/**
 * A premium smartphone built with CSS 3D transforms. The screen is live React
 * UI (sized with container-query units), so it stays crisp, interactive and
 * far lighter than a WebGL model.
 *
 * Performance: the float runs as a CSS animation on the compositor; Motion is
 * only used for the pointer tilt. Everything pauses while the phone is off-screen.
 */
export function Phone3D({
  children, className = "", pose = { x: 6, y: -16, z: 1.5 }, tilt = true, float = true, decorative = false,
}: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [onScreen, setOnScreen] = useState(true);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 55, damping: 16, mass: 0.9 });
  const sy = useSpring(py, { stiffness: 55, damping: 16, mass: 0.9 });
  const rotateY = useTransform(sx, v => pose.y + v * 9);
  const rotateX = useTransform(sy, v => pose.x - v * 6);
  const glareX = useTransform(sx, v => `${38 + v * 34}%`);
  const glare = useMotionTemplate`radial-gradient(130% 70% at ${glareX} -10%, rgba(255,255,255,.32), rgba(255,255,255,0) 58%)`;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!tilt || reduce || !onScreen) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = stage.current?.getBoundingClientRect();
      if (!r) return;
      px.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2))));
      py.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2))));
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [tilt, reduce, onScreen, px, py]);

  return (
    <div
      className={`p3d ${float ? "is-floating" : ""} ${className}`.trim()}
      data-offscreen={onScreen ? undefined : ""}
      ref={stage}
      aria-hidden={decorative || undefined}
    >
      <div className="p3d__float">
        <m.div className="p3d__body" style={{ rotateX, rotateY, rotateZ: pose.z }}>
          {Array.from({ length: EDGE_LAYERS }, (_, i) => (
            <span key={i} className="p3d__edge" style={{ transform: `translateZ(${-(i + 1)}px)` }} />
          ))}
          <span className="p3d__key p3d__key--action" />
          <span className="p3d__key p3d__key--vol1" />
          <span className="p3d__key p3d__key--vol2" />
          <span className="p3d__key p3d__key--power" />
          <div className="p3d__front">
            <div className="p3d__glass">
              <div className="p3d__screen">{children}</div>
              <span className="p3d__island" />
              <m.span className="p3d__glare" style={{ background: glare }} />
            </div>
          </div>
        </m.div>
      </div>
      <span className="p3d__shadow" />
    </div>
  );
}

/** iOS-style status bar for phone screens. */
export function StatusBar({ time = "9:41" }: { time?: string }) {
  return (
    <div className="sbar">
      <span className="sbar__time">{time}</span>
      <span className="sbar__icons">
        <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg viewBox="0 0 16 12"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.5 10.5 0 0 0 8 .4 10.5 10.5 0 0 0 .5 3.4l1.2 1.3A8.7 8.7 0 0 1 8 2.2zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3A7.2 7.2 0 0 0 8 4a7.2 7.2 0 0 0-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4zM8 9.4l2.2-2.1a3.3 3.3 0 0 0-4.4 0z" /></svg>
        <svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4" /><rect x="2.2" y="2.2" width="17" height="7.6" rx="2" /><rect x="23.8" y="4" width="1.8" height="4" rx=".9" opacity=".4" /></svg>
      </span>
    </div>
  );
}
