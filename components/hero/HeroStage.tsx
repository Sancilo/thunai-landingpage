"use client";

import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Mic, Pill, PhoneOff, Utensils, Users, Volume2 } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { LANGS } from "@/lib/phrases";
import { Logo } from "../ui/Logo";
import { Phone3D, StatusBar } from "../ui/Phone3D";
import { Waveform } from "../ui/Waveform";
import { useHeroLang } from "./HeroLanguages";

/** The call clock re-renders on its own, so the rest of the screen stays still. */
function CallStatus({ connected }: { connected: boolean }) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!connected) return;
    const id = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [connected]);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  return <span className="call__status">{connected ? `Amma · ${mm}:${ss}` : "Calling Amma…"}</span>;
}

/** Incoming check-in call on the hero phone. Decorative: the same content is in the page copy. */
function CallScreen() {
  const { lang } = useHeroLang();
  const line = LANGS[lang].lines[0];
  const [connected, setConnected] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setConnected(true), 2200);
    return () => clearTimeout(t);
  }, []);
  // each new greeting is "spoken" for a moment
  useEffect(() => {
    if (!connected) return;
    setSpeaking(true);
    const t = setTimeout(() => setSpeaking(false), 2300);
    return () => clearTimeout(t);
  }, [lang, connected]);

  return (
    <div className="call">
      <StatusBar />
      <p className="call__pill"><span className="call__dot" />Daily check-in · 9:00 AM</p>
      <div className="call__who">
        <span className={`call__ring ${connected ? "" : "is-ringing"}`}>
          <Logo size={160} className="call__logo" load="eager" alt="" />
        </span>
        <strong className="call__name">Thunai</strong>
        <CallStatus connected={connected} />
      </div>

      <div className="call__sub">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={lang}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }}
          >
            <p className="call__native" lang={lang}>{line.n}</p>
            {lang !== "en" && <p className="call__gloss">{line.g}</p>}
          </m.div>
        </AnimatePresence>
      </div>

      <div className="call__wave"><Waveform active={speaking} bars={28} /></div>

      <div className="call__ctl">
        <span className="call__btn"><Mic /></span>
        <span className="call__btn"><Volume2 /></span>
        <span className="call__btn call__btn--end"><PhoneOff /></span>
      </div>
    </div>
  );
}

const CARDS = [
  { cls: "gc--med",  icon: <Pill />,     k: "Medicine reminder",  v: "8:00 AM · from your schedule", chip: "Taken" },
  { cls: "gc--meal", icon: <Utensils />, k: "Lunch check-in",     v: "1:15 PM",                      chip: "Eaten" },
  { cls: "gc--fam",  icon: <Users />,    k: "Family update sent", v: "To Priya & Arjun",             chip: "" },
];

export function HeroStage() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 14 });
  const sy = useSpring(my, { stiffness: 40, damping: 14 });
  const near = { x: useTransform(sx, v => v * 16), y: useTransform(sy, v => v * 12) };
  const far = { x: useTransform(sx, v => v * -10), y: useTransform(sy, v => v * -8) };

  // pointer parallax only on desktop pointers; idle otherwise (no per-frame work)
  useEffect(() => {
    if (reduce || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      if (e.clientY > innerHeight * 1.2) return;
      mx.set((e.clientX / innerWidth) * 2 - 1);
      my.set((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [reduce, mx, my]);

  return (
    <div className="stage">
      <div className="stage__halo" aria-hidden="true" />

      {/* approved circular logo as a floating medallion, care radiating outward */}
      <m.div className="medal" style={far} aria-hidden="true">
        <div className="medal__float">
          <span className="medal__arc medal__arc--1" />
          <span className="medal__arc medal__arc--2" />
          <span className="medal__arc medal__arc--3" />
          <span className="medal__disc"><Logo size={180} load="preload" alt="" /></span>
        </div>
      </m.div>

      <Phone3D className="p3d--hero" decorative>
        <CallScreen />
      </Phone3D>

      {CARDS.map((c, i) => (
        <m.div key={c.k} className={`gc ${c.cls}`} style={i === 1 ? far : near} aria-hidden="true">
          <div className="gc__float" style={{ "--gd": `${(1.4 + i * 0.4).toFixed(1)}s`, "--gt": `${6 + i}s` } as CSSProperties}>
            <div className="gc__in" style={{ "--gi": `${(0.9 + i * 0.25).toFixed(2)}s` } as CSSProperties}>
              <span className="gc__ico">{c.icon}</span>
              <span className="gc__txt"><strong>{c.k}</strong><span>{c.v}</span></span>
              {c.chip && <span className="gc__chip">{c.chip}</span>}
            </div>
          </div>
        </m.div>
      ))}

      <span className="gloss-orb gloss-orb--gold" aria-hidden="true" />
      <span className="gloss-orb gloss-orb--sage" aria-hidden="true" />
    </div>
  );
}
