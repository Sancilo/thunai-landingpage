/**
 * The demo call's recorded audio: one compressed MP3 per language in
 * public/audio/demo, made offline with AI4Bharat's Indic Parler-TTS by
 * scripts/generate-demo-audio.mjs (nothing is generated in the browser, and no
 * paid service is called). The manifest says where each turn starts and ends,
 * so the transcript can follow the audio.
 */
import manifest from "./demo-audio.json";
import { callText, type DemoLang } from "./demo-call";
import { textHash } from "./voice-hash";

export type DemoTrack = {
  /** public URL of the MP3 */
  file: string;
  /** seconds */
  duration: number;
  bytes: number;
  /** fingerprint of the call text the audio was made from */
  hash: string;
  /** [start, end] of each turn, in seconds */
  turns: [number, number][];
  /** whether each turn is spoken in the audio (Amma's reply may be text only) */
  voiced: boolean[];
};

export type DemoAudioManifest = {
  model: string | null;
  revision: string | null;
  /** per language: the model's named voice for each person (null = an unnamed voice) */
  voices?: Partial<Record<DemoLang, { thunai: string | null; amma: string | null }>>;
  /** older audio (Mithi v1 Flash) named its voices this way */
  voice?: string | null;
  parentVoice?: string | null;
  /** bumped when the voice settings change (scripts/generate-demo-audio.mjs) */
  voicesVersion?: number;
  generatedAt: string | null;
  tracks: Partial<Record<DemoLang, DemoTrack>>;
};

// JSON can't express the [start, end] pairs as tuples, hence the unknown step
export const demoAudio = manifest as unknown as DemoAudioManifest;

/** The voice model, in words, for the notes on the page. */
export const modelLabel = /parler/i.test(demoAudio.model ?? "")
  ? "AI4Bharat’s open-source Indic Parler-TTS"
  : "the open-source Mithi v1 Flash model";

/** This language's audio — only if it was generated from exactly the text shown on screen. */
export function trackFor(lang: DemoLang): DemoTrack | null {
  const t = demoAudio.tracks[lang];
  return t && t.hash === textHash(callText(lang)) ? t : null;
}
