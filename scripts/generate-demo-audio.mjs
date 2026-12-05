#!/usr/bin/env node
/**
 * Makes the demo call's audio with AI4Bharat's Indic Parler-TTS — offline, on this machine:
 * one compressed MP3 per language in public/audio/demo, and lib/demo-audio.json,
 * which tells the website where each turn starts and ends.
 *
 *   npm run voices                   every language whose wording changed or has no audio yet
 *   npm run voices -- --lang=bn      one language
 *   npm run voices -- --force        remake everything
 *   npm run voices -- --threads=4    CPU threads (default: all)
 *
 * `npm run build` runs this first with --if-ready: on a machine where the model is set up it
 * makes any missing or out-of-date audio before building; anywhere else — a build server,
 * Vercel, a laptop without the setup — it says so and the build carries on with the MP3s
 * already in public/audio/demo. A failed generation never stops the build (the site shows
 * "audio unavailable" for any language whose audio doesn't match its text).
 *
 * One-time setup first:  npm run voices:setup   (≈ 6 GB — deliberately not part of the build)
 * The model never runs in the browser and no paid service is called. The audio is
 * made from exactly the lines in lib/demo-call.ts; if a line changes later, that
 * language shows "audio unavailable" on the site until this is run again.
 *
 * Both people speak, as two different named voices, each line in the emotion that fits
 * it (lib/demo-call.ts MOODS) — see scripts/parler/make_demo_audio.py. Changing the voices
 * or descriptions there? Raise VOICES_VERSION below and every language is remade.
 *
 * Listen before publishing: voice-review/index.html has every line on its own and
 * the whole call, with a checklist for a native speaker.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = join(ROOT, "lib/demo-audio.json");
const OUT = join(ROOT, "public/audio/demo");
const REVIEW = join(ROOT, "voice-review");
/** bump when the voices or descriptions in scripts/parler/make_demo_audio.py change: every language is remade */
const VOICES_VERSION = 3;
const SEED = 7; // generation is random; a fixed seed makes it repeatable

const args = process.argv.slice(2);
const opt = name => args.find(a => a.startsWith(`--${name}=`))?.split("=")[1];
/** --if-ready (used by `npm run build`): never fail, never install — skip when the model isn't here */
const IF_READY = args.includes("--if-ready");
const skip = why => { console.log(`Demo audio: ${why}`); process.exit(0); };
const stop = msg => { if (IF_READY) skip(`${msg} — building with the audio already in public/audio/demo.`); console.error(msg); process.exit(1); };

// build servers never generate audio: they ship the MP3s made on a developer's machine
if (IF_READY && (process.env.CI || process.env.VERCEL || process.env.NETLIFY || process.env.CF_PAGES))
  skip("skipped on the build server — using the MP3s in public/audio/demo.");
const HOME = process.env.PARLER_HOME || join(homedir(), ".cache/thunai-parler");
const PY = process.env.PARLER_PYTHON || join(HOME, "env/bin/python");
const MODEL = process.env.PARLER_MODEL || join(HOME, "indic-parler-tts");
const FFMPEG = process.env.FFMPEG || join(HOME, "env/bin/ffmpeg");

for (const [what, p] of [["Python", PY], ["Indic Parler-TTS", join(MODEL, "config.json")], ["its description tokenizer", join(MODEL, "description-tokenizer")], ["ffmpeg", FFMPEG]]) {
  if (!existsSync(p)) {
    if (IF_READY) skip(`the voice model isn't set up on this machine (no ${what}), so no new audio was made — building with the audio already in public/audio/demo. One-time setup: npm run voices:setup`);
    console.error(`${what} not found at ${p}\nRun the one-time setup first:  npm run voices:setup`);
    process.exit(1);
  }
}

// loaded only now, so build servers (which may run a Node without TypeScript support) never import them
process.removeAllListeners("warning"); // the harmless "module type" notice for importing .ts files
const { DEMO_LANGS, MOODS, callText, demoLines } = await import("../lib/demo-call.ts");
const { textHash } = await import("../lib/voice-hash.ts");

const only = opt("lang");
if (only && !DEMO_LANGS.some(l => l.code === only)) {
  console.error(`Unknown --lang=${only}. Use one of: ${DEMO_LANGS.map(l => l.code).join(", ")}`);
  process.exit(1);
}

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
manifest.tracks ??= {};
const todo = DEMO_LANGS.map(l => l.code).filter(code => {
  if (only && code !== only) return false;
  const have = manifest.tracks[code];
  return args.includes("--force") || manifest.voicesVersion !== VOICES_VERSION || !have || have.hash !== textHash(callText(code)) || !existsSync(join(ROOT, "public", have.file));
});
if (!todo.length) skip("every language's audio is up to date.");

const work = join(tmpdir(), `thunai-voices-${process.pid}`);
mkdirSync(work, { recursive: true });
const job = {
  model_dir: MODEL, ffmpeg: FFMPEG, out_dir: work, review_dir: REVIEW, seed: SEED,
  threads: opt("threads") ? Number(opt("threads")) : undefined,
  calls: Object.fromEntries(todo.map(code => [code, { lines: demoLines(code).map(({ speaker, text }, i) => ({ speaker, text, mood: MOODS[i] })) }])),
};
writeFileSync(join(work, "job.json"), JSON.stringify(job));
console.log(`Making ${todo.length} call${todo.length > 1 ? "s" : ""} with Indic Parler-TTS: ${todo.join(", ")} (CPU — a few minutes per language)\n`);

const run = spawnSync(PY, [join(ROOT, "scripts/parler/make_demo_audio.py"), join(work, "job.json")], { stdio: "inherit" });
if (run.status !== 0) { rmSync(work, { recursive: true, force: true }); stop("Audio generation failed, so nothing was changed"); }
const result = JSON.parse(readFileSync(join(work, "result.json"), "utf8"));

mkdirSync(OUT, { recursive: true });
let warned = 0;
for (const code of todo) {
  const r = result.calls[code];
  const hash = textHash(callText(code));
  const file = `/audio/demo/${code}-${textHash(`${callText(code)}|voices-v${VOICES_VERSION}`)}.mp3`; // a new name whenever text or voices change
  copyFileSync(r.mp3, join(ROOT, "public", file));
  const old = manifest.tracks[code]?.file;
  if (old && old !== file) rmSync(join(ROOT, "public", old), { force: true });
  manifest.tracks[code] = { file, duration: r.duration, bytes: r.bytes, hash, turns: r.turns, voiced: r.voiced };
  if (r.warnings.length) { warned++; console.warn(`  ⚠ ${code}: ${r.warnings.join("; ")}`); }
}

const source = existsSync(join(MODEL, ".thunai-source")) ? readFileSync(join(MODEL, ".thunai-source"), "utf8").trim() : "ai4bharat/indic-parler-tts";
const [model, revision] = source.split("@");
// who speaks in each language: the model's named voices (null = an unnamed older-sounding voice)
const voices = Object.fromEntries(DEMO_LANGS.map(l => l.code).map(c => [c, result.voices[c]]));
delete manifest.voice; delete manifest.parentVoice;
Object.assign(manifest, { model, revision: revision ?? null, voices, voicesVersion: VOICES_VERSION, generatedAt: new Date().toISOString() });
manifest.tracks = Object.fromEntries(DEMO_LANGS.map(l => l.code).filter(c => manifest.tracks[c]).map(c => [c, manifest.tracks[c]]));
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");

/* a page for listening to everything, line by line, before it goes live */
const rel = p => relative(REVIEW, p).split("\\").join("/");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const sections = DEMO_LANGS.filter(l => manifest.tracks[l.code]).map(l => {
  const t = manifest.tracks[l.code];
  const rows = demoLines(l.code).map((ln, i) => {
    const clips = `<audio controls preload="none" src="${l.code}/${i + 1}-${ln.speaker}.wav"></audio>`;
    const name = result.voices[l.code][ln.speaker] ?? "unnamed older voice";
    return `<tr><td>${i + 1}</td><td>${ln.speaker === "thunai" ? "Thunai" : "Amma"} — ${name}<br><small>${MOODS[i]}</small></td><td lang="${l.code}">${esc(ln.text)}<br><small>${esc(ln.gloss)}</small></td><td>${clips}</td><td>☐ correct&nbsp;&nbsp;☐ natural</td></tr>`;
  }).join("");
  return `<h2>${l.english} · <span lang="${l.code}">${l.name}</span></h2><p>Whole call (${t.duration.toFixed(1)}s, ${(t.bytes / 1024).toFixed(0)} KB): <audio controls preload="none" src="${rel(join(ROOT, "public", t.file))}"></audio></p><table><tr><th>#</th><th>Who</th><th>Text</th><th>Audio</th><th>Native speaker check</th></tr>${rows}</table>`;
}).join("");
mkdirSync(REVIEW, { recursive: true });
writeFileSync(join(REVIEW, "index.html"), `<!doctype html><meta charset="utf-8"><title>Thunai demo audio — listening review</title>
<style>body{font:15px/1.5 system-ui;margin:2rem;max-width:1100px;color:#293B35}table{border-collapse:collapse;width:100%}td,th{border-top:1px solid #ddd;padding:.5rem;text-align:left;vertical-align:top}small{color:#666}audio{height:32px}</style>
<h1>Demo audio — listening review</h1><p>Made ${new Date().toLocaleString()} with ${esc(source)}, each line in its own emotion. Check every line for pronunciation and naturalness with a native speaker before publishing.</p>${sections}`);

rmSync(work, { recursive: true, force: true });
console.log(`\n${todo.length} language${todo.length > 1 ? "s" : ""} done${warned ? `, ${warned} with warnings to listen for` : ""}. Manifest: lib/demo-audio.json`);
console.log(`Listen first: ${relative(process.cwd(), join(REVIEW, "index.html"))}  ·  then rebuild (npm run build).`);
