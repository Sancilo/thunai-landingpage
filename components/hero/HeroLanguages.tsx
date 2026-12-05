"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { track } from "@/lib/analytics";
import { ORDER, type LangCode } from "@/lib/phrases";

const HOLD = 3400; // ms each greeting stays on the hero phone

type Ctx = { lang: LangCode; index: number; set: (l: LangCode) => void };
const LangCtx = createContext<Ctx>({ lang: "ta", index: 0, set: () => {} });
export const useHeroLang = () => useContext(LangCtx);

/** Shares the gently cycling preview language between the hero copy and the phone. */
export function HeroLanguages({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [pausedUntil, setPausedUntil] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      if (Date.now() < pausedUntil || document.hidden) return;
      setIndex(i => (i + 1) % ORDER.length);
    }, HOLD);
    return () => clearInterval(id);
  }, [reduce, pausedUntil]);

  const set = (l: LangCode) => {
    setIndex(ORDER.indexOf(l));
    track("Language Select", { lang: l, context: "hero" });
    setPausedUntil(Date.now() + HOLD * 2); // let them read what they chose
  };

  return <LangCtx.Provider value={{ lang: ORDER[index], index, set }}>{children}</LangCtx.Provider>;
}

/** A quiet line of the six languages — present, never dominant. */
export function LanguagePreview() {
  const { lang, set } = useHeroLang();
  return (
    <div className="lpv" role="group" aria-label="Languages Thunai speaks">
      <span className="lpv__k">Speaks</span>
      <ul className="lpv__list">
        {ORDER.map(code => (
          <li key={code}>
            <button
              type="button"
              lang={code}
              className={`lpv__b ${code === lang ? "is-on" : ""}`}
              aria-pressed={code === lang}
              onClick={() => set(code)}
            >
              {{ ta: "தமிழ்", ml: "മലയാളം", en: "English", te: "తెలుగు", hi: "हिन्दी", kn: "ಕನ್ನಡ" }[code]}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
