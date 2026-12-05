"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DemoTrack } from "@/lib/demo-audio";

/**
 * unavailable — no audio file for this language (or it failed to load): no Play button
 * ready       — audio is there, nothing has played yet
 * loading     — Play was pressed, waiting for the first sound
 * playing · paused · ended
 */
export type CallState = "unavailable" | "ready" | "loading" | "playing" | "paused" | "ended";

/**
 * Plays one language's recorded demo call. Never autoplays: sound starts only from
 * play(). Changing the track stops the previous one and waits for Play again.
 * The progress bar is moved directly (via barRef) every frame; React only
 * re-renders when the turn, the speaking state or the whole second changes.
 */
export function useCallAudio(track: DemoTrack | null) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const barRef = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<CallState>(track ? "ready" : "unavailable");
  const [sec, setSec] = useState(0);
  const [turn, setTurn] = useState(-1);
  const [speaking, setSpeaking] = useState(false);
  const trackRef = useRef(track);

  const show = useCallback((t: number) => {
    const tr = trackRef.current;
    if (!tr) return;
    const dur = tr.duration || 1;
    if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, t / dur)})`;
    // the turn being heard: the last one that has started
    let k = -1;
    for (let i = 0; i < tr.turns.length; i++) if (t >= tr.turns[i][0] - 0.02) k = i;
    const talking = k >= 0 && tr.voiced[k] && t <= tr.turns[k][1];
    setTurn(k);
    setSpeaking(talking);
    setSec(Math.floor(t));
  }, []);

  /* a new language: stop whatever was playing and get the new file ready (no autoplay) */
  useEffect(() => {
    trackRef.current = track;
    const a = audio.current ?? (audio.current = new Audio());
    a.pause();
    setTurn(-1); setSpeaking(false); setSec(0);
    if (barRef.current) barRef.current.style.transform = "scaleX(0)";
    if (!track) {
      a.removeAttribute("src");
      a.load();
      setState("unavailable");
      return;
    }
    a.preload = "auto"; // buffer this language's small MP3 now, so Play starts at once (and a missing file shows up before anyone presses Play)
    a.src = track.file;
    a.load();
    setState("ready");
  }, [track]);

  /* follow the element's own events, so the UI never claims a state the audio isn't in */
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    let raf = 0;
    const tick = () => { show(a.currentTime); raf = requestAnimationFrame(tick); };
    const on: Record<string, () => void> = {
      playing: () => { setState("playing"); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); },
      waiting: () => { if (!a.paused) setState("loading"); },
      pause: () => { cancelAnimationFrame(raf); if (!a.ended) setState(s => (s === "unavailable" ? s : a.currentTime > 0 ? "paused" : "ready")); show(a.currentTime); },
      ended: () => { cancelAnimationFrame(raf); setState("ended"); show(trackRef.current?.duration ?? a.currentTime); setSpeaking(false); },
      error: () => { if (a.getAttribute("src")) { cancelAnimationFrame(raf); setState("unavailable"); } },
    };
    for (const [k, fn] of Object.entries(on)) a.addEventListener(k, fn);
    return () => {
      cancelAnimationFrame(raf);
      for (const [k, fn] of Object.entries(on)) a.removeEventListener(k, fn);
    };
  }, [show, track]);

  /* stop and let go of the audio when the demo goes away */
  useEffect(() => () => { const a = audio.current; if (a) { a.pause(); a.removeAttribute("src"); a.load(); } }, []);

  const play = useCallback(() => {
    const a = audio.current;
    if (!a || !trackRef.current || state === "unavailable") return;
    if (a.ended) a.currentTime = 0;
    setState("loading");
    a.play().catch((err: DOMException) => {
      // a file the browser can't play is unavailable; anything else (e.g. interrupted) just stays paused
      if (err?.name === "NotSupportedError") setState("unavailable");
      else setState(a.currentTime > 0 ? "paused" : "ready");
    });
  }, [state]);

  const pause = useCallback(() => { audio.current?.pause(); }, []);

  const replay = useCallback(() => {
    const a = audio.current;
    if (!a || !trackRef.current) return;
    a.currentTime = 0;
    show(0);
    play();
  }, [play, show]);

  return { state, sec, turn, speaking, barRef, play, pause, replay };
}
