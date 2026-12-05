"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { CheckCheck, Info, Mic, Pause, PhoneOff, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { DEMO_LANGS, FAMILY_UPDATE, demoLines, type DemoLang, type DemoLanguage, type DemoLine } from "@/lib/demo-call";
import { demoAudio, modelLabel, trackFor } from "@/lib/demo-audio";
import { track as trackEvent } from "@/lib/analytics";
import { Logo } from "../ui/Logo";
import { Phone3D, StatusBar } from "../ui/Phone3D";
import { Waveform } from "../ui/Waveform";
import { useCallAudio, type CallState } from "./useCallAudio";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ───────────────────────── phone: in-call screen ───────────────────────── */
function InCall({ state, line, textOnly, speaking, sec, L }: {
  state: CallState; line: DemoLine | null; textOnly: boolean; speaking: boolean; sec: number; L: DemoLanguage;
}) {
  const label: Record<CallState, string> = {
    unavailable: "Audio unavailable",
    ready: "Ready to call",
    loading: "Connecting…",
    playing: fmt(sec),
    paused: `On hold · ${fmt(sec)}`,
    ended: `Call ended · ${fmt(sec)}`,
  };
  const live = state === "playing";
  const showLine = line && state !== "ready" && state !== "unavailable";
  return (
    <div className={`incall ${live ? "is-live" : ""}`}>
      <StatusBar />
      <span className="incall__demo">Product demo</span>

      <div className="incall__parties">
        <span className={`incall__p ${speaking && line?.speaker === "thunai" ? "is-talking" : ""}`}>
          <Logo size={120} />
        </span>
        <span className={`incall__link ${live ? "is-on" : ""}`}><i /></span>
        <span className={`incall__p incall__p--amma ${speaking && line?.speaker === "amma" ? "is-talking" : ""}`}>
          <span lang={L.code}>{L.initial}</span>
        </span>
      </div>

      <strong className="incall__title">Amma</strong>
      <span className="incall__status">{label[state]}</span>

      <div className="incall__sub">
        <AnimatePresence mode="wait" initial={false}>
          {showLine ? (
            <m.div
              key={line.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 0.8, 0.24, 1] }}
            >
              <span className={`incall__who incall__who--${line.speaker}`}>
                {line.speaker === "thunai" ? "Thunai" : textOnly ? "Amma · reply shown as text" : "Amma"}
              </span>
              <p className="incall__text" lang={L.code}>{line.text}</p>
              {line.gloss && <p className="incall__gloss">{line.gloss}</p>}
            </m.div>
          ) : (
            <m.p key={state} className="incall__idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {state === "unavailable" ? `The ${L.english} audio isn’t available yet` : `Press play to hear the call in ${L.english}`}
            </m.p>
          )}
        </AnimatePresence>
      </div>

      <div className="incall__wave"><Waveform active={speaking} tone={line?.speaker ?? "thunai"} bars={28} /></div>

      <div className="incall__ctl">
        <span className="call__btn"><Mic /></span>
        <span className="call__btn"><Volume2 /></span>
        <span className="call__btn call__btn--end"><PhoneOff /></span>
      </div>
    </div>
  );
}

/* ───────────────────────── who you're hearing ───────────────────────── */
function VoiceNote({ lang }: { lang: DemoLang }) {
  const v = demoAudio.voices?.[lang];
  if (v) return (
    <>Recorded in advance with {modelLabel} — synthetic voices, not real people. Thunai is the model’s voice “{v.thunai}”{" "}
      and Amma is {v.amma ? <>“{v.amma}”</> : <>a second, older-sounding voice</>}, each line spoken with its own emotion.</>
  );
  if (demoAudio.parentVoice) return (
    <>Recorded in advance with {modelLabel} — synthetic voices, not real people. The model has only one female voice, so Amma is that same voice made older: lower, slower and warmer.</>
  );
  return <>Thunai’s voice was recorded in advance with {modelLabel}. Amma’s reply is shown as text.</>;
}

/* ───────────────────────── accessible language picker (radio group) ───────────────────────── */
function LangPicker({ value, onChange }: { value: DemoLang; onChange: (v: DemoLang) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const i = DEMO_LANGS.findIndex(l => l.code === value);
  const onKey = (e: KeyboardEvent) => {
    const n = DEMO_LANGS.length;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key as string];
    let to: number | null = step ? (i + step + n) % n : null;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = n - 1;
    if (to === null) return;
    e.preventDefault();
    onChange(DEMO_LANGS[to].code);
    refs.current[to]?.focus();
  };
  return (
    <div className="seg seg--langs" role="radiogroup" aria-label="Demo language" onKeyDown={onKey}>
      {DEMO_LANGS.map((l, k) => (
        <button
          key={l.code}
          ref={el => { refs.current[k] = el; }}
          type="button"
          role="radio"
          aria-checked={l.code === value}
          tabIndex={l.code === value ? 0 : -1}
          lang={l.code}
          title={l.english}
          className={`seg__b ${l.code === value ? "is-on" : ""}`}
          onClick={() => onChange(l.code)}
        >
          {l.name}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── the demo ───────────────────────── */
export function ConversationDemo() {
  const reduce = useReducedMotion();
  const [lang, setLang] = useState<DemoLang>("ta");
  const L = DEMO_LANGS.find(l => l.code === lang)!;
  const lines = useMemo(() => demoLines(lang), [lang]);
  const audioTrack = useMemo(() => trackFor(lang), [lang]);
  const { state, sec, turn, speaking, barRef, play, pause, replay } = useCallAudio(audioTrack);
  const line = turn >= 0 ? lines[turn] : null;
  const busy = state === "playing" || state === "loading";
  const textOnly = (i: number) => !audioTrack || !audioTrack.voiced[i];

  const chooseLang = (v: DemoLang) => {
    if (v === lang) return;
    trackEvent("Language Select", { lang: v, context: "demo" });
    setLang(v); // the hook stops the previous language's audio
  };

  /* analytics: language only — never anything said in the call */
  const prev = useRef(state);
  useEffect(() => {
    const was = prev.current;
    prev.current = state;
    if (state === "loading" && (was === "ready" || was === "ended")) trackEvent("Demo Play", { lang });
    if (state === "ended" && was !== "ended") trackEvent("Demo Complete", { lang });
  }, [state, lang]);

  /* keep the current turn in view inside the transcript (never scrolls the page) */
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-i="${turn}"]`);
    if (!list || !el) return;
    list.scrollTo({ top: el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2, behavior: reduce ? "auto" : "smooth" });
  }, [turn, reduce]);

  const started = state === "playing" || state === "paused" || state === "loading";
  const playLabel = { unavailable: "", ready: "Play the call", loading: "Pause", playing: "Pause", paused: "Resume", ended: "Play again" }[state];
  const total = audioTrack ? fmt(audioTrack.duration) : "";

  return (
    <div className="demo__grid">
      <div className="demo__phone">
        <Phone3D className="p3d--demo" pose={{ x: 4, y: 14, z: -1.5 }} decorative>
          <InCall state={state} line={line} textOnly={turn >= 0 && textOnly(turn)} speaking={speaking} sec={state === "ended" ? Math.floor(audioTrack?.duration ?? sec) : sec} L={L} />
        </Phone3D>
      </div>

      <div className="demo__panel surface">
        <div className="demo__opt">
          <span className="demo__lbl" id="demo-lang-lbl">Language</span>
          <LangPicker value={lang} onChange={chooseLang} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <m.ol
            key={lang}
            ref={listRef}
            className="tx"
            aria-label={`Conversation transcript in ${L.english}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 0.8, 0.24, 1] }}
          >
            {lines.map((ln, i) => {
              const at = !started && state !== "ended" ? "rest" : state === "ended" || turn > i ? "past" : turn === i ? "now" : "next";
              return (
                <li
                  key={ln.id}
                  data-i={i}
                  className={`tx__row tx__row--${ln.speaker} is-${at}`}
                  aria-current={at === "now" ? "true" : undefined}
                >
                  <span className="tx__av" aria-hidden="true">
                    {ln.speaker === "thunai" ? <Logo size={64} alt="" /> : <span lang={lang}>{L.initial}</span>}
                  </span>
                  <div className="tx__body">
                    <span className="tx__who">
                      {ln.speaker === "thunai" ? "Thunai" : <>Amma{lang !== "en" && <> · <span lang={lang}>{L.amma}</span></>}</>}
                      {ln.speaker === "amma" && textOnly(i) && <span className="tx__tag" title="This reply isn't spoken in the recording.">text only</span>}
                      {at === "now" && speaking && <span className="tx__live"><i /><i /><i /> speaking</span>}
                    </span>
                    <p className="tx__text" lang={lang}>{ln.text}</p>
                    {ln.gloss && <p className="tx__gloss">{ln.gloss}</p>}
                  </div>
                </li>
              );
            })}
          </m.ol>
        </AnimatePresence>

        {state === "unavailable" ? (
          <p className="dctl dctl--na" role="status">
            <VolumeX aria-hidden="true" />
            <span><strong>Audio unavailable.</strong> The {L.english} recording isn’t ready yet — you can still read the whole call above.</span>
          </p>
        ) : (
          <div className="dctl">
            <button type="button" className="btn btn--solid dctl__play" onClick={busy ? pause : play} aria-label={`${playLabel} (${L.english})`}>
              {busy ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {playLabel}
            </button>
            <button type="button" className="dctl__icon" onClick={replay} disabled={!started && state !== "ended"} aria-label="Replay from the start" title="Replay from the start">
              <RotateCcw aria-hidden="true" />
            </button>
            <div className="dctl__prog">
              <span><span lang={lang}>{L.name}</span>{lang !== "en" && ` · ${L.english}`} <span className="dctl__time">{fmt(state === "ended" ? audioTrack?.duration ?? sec : sec)} / {total}</span></span>
              <span className="dctl__bar" aria-hidden="true"><i ref={barRef} /></span>
            </div>
          </div>
        )}

        <p className="demo__voice">
          <Info aria-hidden="true" />
          <span>
            {audioTrack ? <VoiceNote lang={lang} /> : <>When the recordings are ready, the call will play in synthetic voices recorded in advance — never real people. Nothing plays until you press Play.</>}
          </span>
        </p>

        {/* screen readers: Amma's text-only reply is read out when its turn comes */}
        <p className="sr" aria-live="polite">{state === "playing" && line?.speaker === "amma" && textOnly(turn) ? `Amma, shown as text: ${line.text}${line.gloss ? ` — ${line.gloss}` : ""}` : ""}</p>

        <AnimatePresence>
          {state === "ended" && (
            <m.div
              className="fam"
              initial={{ opacity: 0, y: 14, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 0.8, 0.24, 1] }}
            >
              <div className="fam__in">
                <p className="fam__h"><CheckCheck aria-hidden="true" /> After the call, the family sees <span className="demo-tag">Demo</span></p>
                <ul className="fam__list">
                  {FAMILY_UPDATE.map(u => (
                    <li key={u.text} className={`fam__i fam__i--${u.tone}`}>
                      <span className="fam__dot" aria-hidden="true" />
                      {u.text}
                    </li>
                  ))}
                </ul>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
