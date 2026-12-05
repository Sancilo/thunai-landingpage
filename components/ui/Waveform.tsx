import type { CSSProperties } from "react";

export type WaveTone = "thunai" | "amma";

type Props = {
  /** someone is speaking right now */
  active: boolean;
  tone?: WaveTone;
  className?: string;
  /** number of bars */
  bars?: number;
};

/**
 * Voice-like visualiser built from CSS bars, animated on the compositor —
 * no JavaScript runs per frame. Bars are fuller in the middle, like a voice,
 * each with its own rhythm so the motion never looks mechanical.
 */
export function Waveform({ active, tone = "thunai", className = "", bars = 32 }: Props) {
  return (
    <div
      className={`wv wv--${tone} ${active ? "is-active" : ""} ${className}`.trim()}
      style={{ "--n": bars } as CSSProperties}
      aria-hidden="true"
    >
      {Array.from({ length: bars }, (_, i) => {
        const win = Math.sin((Math.PI * (i + 0.5)) / bars) ** 0.9;
        const h = 0.22 + 0.78 * win * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + 0.4)));
        return (
          <i
            key={i}
            style={{
              "--h": h.toFixed(3),
              "--k": (i / (bars - 1)).toFixed(3),
              "--dur": `${(0.38 + ((i * 37) % 23) / 100).toFixed(2)}s`,
              "--del": `${(-((i * 53) % 41) / 100).toFixed(2)}s`,
            } as CSSProperties}
          />
        );
      })}
    </div>
  );
}
