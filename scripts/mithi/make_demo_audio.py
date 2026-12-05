#!/usr/bin/env python3
"""Thunai demo-call audio with Mithi v1 Flash — runs offline, on this machine only.

Called by scripts/generate-demo-audio.mjs (npm run voices) with a job file:

    {"model_dir": "...", "ffmpeg": "...", "out_dir": "...", "review_dir": "...", "threads": 6,
     "calls": {"ta": {"lines": [{"speaker": "thunai", "text": "..."}, ...]}, ...}}

and writes <out_dir>/result.json. For each language it makes ONE track with both
people speaking, natural pauses between turns, every line levelled to the same calm
loudness (so all seven languages sound equally soft), encoded as a small MP3.

Two voices from one model. Mithi has one female voice (Charvi) and one male (Satvik).
  Thunai — Charvi, with livelier intonation than the model's default and the slight
           slowing at the end of a phrase that people do naturally.
  Amma   — an older woman made from the same model: Charvi's speaking style, three
           semitones lower, about 15% slower, calmer intonation, and a darker timbre
           (a quarter of Satvik's voice colour blended in). The website says so.
All of this uses the model's own prosody (per-sound duration and pitch) before the
audio is synthesised — nothing is pitch-shifted or time-stretched afterwards.

Each line is also saved to the review folder for a native speaker to check.
"""
import json
import os
import subprocess
import sys
import time

os.environ.setdefault("HF_HUB_OFFLINE", "1")          # the model is already on disk: never fetch anything
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")

import numpy as np  # noqa: E402

job = json.load(open(sys.argv[1], encoding="utf-8"))
sys.path.insert(0, job["model_dir"])

import torch  # noqa: E402

if job.get("threads"):
    torch.set_num_threads(int(job["threads"]))

import soundfile as sf  # noqa: E402
from mithi_tts import SR, Mithi  # noqa: E402
from mithi_tts import frontend as fe  # noqa: E402
from mithi_tts.prosody import P5_COLS, WRITER_LANGS, decode  # noqa: E402

# How each person sounds (see the notes at the top).
#   timbre: voice colour (Kokoro style) mix · pitch: semitones vs the model's raw pitch
#   expand: how far the pitch swings around its average (1 = as written by the model)
#   pace: >1 = slower · final: extra length on the last sounds before , . ! ?
VOICES = {
    "thunai": {"speaker": "charvi", "timbre": {"charvi": 1.0}, "pitch": 0.6, "expand": 1.22, "pace": 1.0, "final": 1.22},
    "amma": {"speaker": "charvi", "timbre": {"charvi": 0.75, "satvik": 0.25}, "pitch": -2.4, "expand": 0.9, "pace": 1.14, "final": 1.3},
}
SLOWER = {"kn": 1.07, "ml": 1.07}  # the model reads these a little fast (its README says so)

TARGET_RMS = 10 ** (-21 / 20)      # speech level ≈ −21 dBFS: calm and clear, never loud
PEAK = 10 ** (-3 / 20)             # peaks stay below −3 dBFS
LEAD, TAIL = 0.35, 0.45            # silence before the first and after the last word (s)
GAP_THUNAI = 0.6                   # between two of Thunai's turns
GAP_TO_AMMA, GAP_FROM_AMMA = 0.75, 0.55   # Amma takes a moment to answer; Thunai replies promptly
FADE = int(SR * 0.012)             # 12 ms fades: no clicks at the edges


def stretch(dur, dec_ids, pace, final):
    """Scale each sound's duration (25 ms units), longer on the last two sounds before
    punctuation. Rounding error is carried forward so the overall pace stays exact."""
    ids = dec_ids.tolist()
    want = dur.astype(np.float64) * pace
    for t in range(len(ids) - 1):
        nxt = next((x for x in ids[t + 1:] if x != fe.SPACE), None)
        if nxt in fe.PUNCT_IDS and ids[t] not in fe.PUNCT_IDS and ids[t] != fe.SPACE:
            want[t] *= final
            if t > 0 and ids[t - 1] not in fe.PUNCT_IDS and ids[t - 1] != fe.SPACE:
                want[t - 1] *= 1 + (final - 1) / 2
    out, carry = np.zeros(len(dur), np.int64), 0.0
    for t, w in enumerate(want):
        if dur[t] == 0:
            continue
        v = w + carry
        out[t] = max(1, int(round(v)))
        carry = v - out[t]
    return out


@torch.no_grad()
def speak_piece(text, lang, v, seed=0):
    """One sentence — the steps of mithi_tts' synth_sentence, with this voice's prosody applied."""
    s = tts.settings
    torch.manual_seed(seed)
    norm, ps = fe.phonemes(text, lang)
    ids = torch.LongTensor([0, *[i for i in map(tts.vocab.get, ps) if i is not None], 0])
    words = fe.words_of(text, norm)
    tok_word, n_groups = fe.token_words(ids.tolist())
    if n_groups == len(words):
        wv, _ = tts.text_enc.word_vectors(" ".join(words))
        tw = torch.tensor(tok_word)
        word_vec, has = wv[tw.clamp(min=0)][None], (tw >= 0)[None]
    else:                                                   # word / phoneme groups disagree: phonemes only
        word_vec = torch.zeros(1, len(ids), tts.text_enc.dim)
        has = torch.zeros(1, len(ids), dtype=torch.bool)
    x = ids[None]
    spk = torch.tensor([tts.voices.index(v["speaker"])])
    H = tts.writer.read(x, word_vec, has, spk, torch.tensor([WRITER_LANGS.index(lang)]), torch.zeros_like(x, dtype=torch.bool))
    head_temp = {k: s["voicing_temp"] for k in ("voiced", "uv0", "uv1")}
    dec_ids, codes = tts.writer.sample(H, ids, fe.PAUSE_IDS, temp=s["writer_temp"], top_p=s["writer_top_p"], head_temp=head_temp)
    codes[[0, -1], 0] = codes[[0, -1], 0].clamp(max=s["edge_max"])
    p5 = codes[:, :P5_COLS].numpy().copy()
    p5[:, 0] = stretch(p5[:, 0], dec_ids, v["pace"] * SLOWER.get(lang, 1.0), v["final"])
    dur, f0, en = decode(p5)
    voiced = f0 > 0
    if voiced.any():                                        # livelier (or calmer) intonation, then this voice's pitch
        st = 12 * np.log2(f0[voiced] / 100)
        mid = float(np.median(st))
        st = np.clip(mid + v["expand"] * (st - mid), mid - 9, mid + 11) + v["pitch"]
        f0[voiced] = (100 * 2 ** (st / 12)).astype(np.float32)
    y = dec_ids[None]
    T = int(dur.sum())
    aln = torch.zeros(1, y.shape[1], T)
    aln[0, torch.repeat_interleave(torch.arange(y.shape[1]), torch.from_numpy(dur)), torch.arange(T)] = 1
    pack = sum(w * tts.packs[name] for name, w in v["timbre"].items())
    ref = pack[min(len(ps), len(pack)) - 1]
    h = tts.kokoro.text_encoder(y, torch.tensor([y.shape[1]]), torch.zeros_like(y, dtype=torch.bool)) @ aln
    audio = tts.kokoro.decoder(h, torch.from_numpy(f0)[None], torch.from_numpy(en)[None], ref[:, :128])
    return audio.squeeze().float().cpu().numpy()


def speak(text, lang, who):
    pieces = tts.split(text, lang)                          # long text: sentence by sentence, as the model does
    out = []
    for k, piece in enumerate(pieces):
        if k:
            out.append(np.zeros(int(0.15 * SR), np.float32))
        out.append(speak_piece(piece, lang, VOICES[who]).astype(np.float32))
    return np.clip(np.concatenate(out), -1.0, 1.0)


def voiced_rms(x):
    frame = int(SR * 0.02)
    tot = n = 0.0
    for i in range(0, max(0, len(x) - frame), frame):
        f = x[i:i + frame]
        if float(np.sqrt(np.mean(f * f))) > 0.01:          # skip pauses
            tot += float(np.sum(f * f))
            n += len(f)
    return (tot / n) ** 0.5 if n else 0.0


def level(x):
    """Same loudness for every line, peaks well below full scale, soft edges."""
    rms, peak = voiced_rms(x), float(np.max(np.abs(x))) if len(x) else 0.0
    if rms and peak:
        x = x * min(TARGET_RMS / rms, PEAK / peak)
    if len(x) > 2 * FADE:
        ramp = np.linspace(0.0, 1.0, FADE, dtype=np.float32)
        x[:FADE] *= ramp
        x[-FADE:] *= ramp[::-1]
    return x.astype(np.float32)


def longest_pause(x):
    frame = int(SR * 0.02)
    quiet = [float(np.sqrt(np.mean(x[i:i + frame] ** 2))) < 0.004 for i in range(0, max(0, len(x) - frame), frame)]
    best = run = 0
    for q in quiet:
        run = run + 1 if q else 0
        best = max(best, run)
    return best * 0.02


def checks(text, raw, lang):
    """Automatic warning signs — they don't replace listening."""
    warn = []
    secs = len(raw) / SR
    words = max(1, len(text.split()))
    if not secs:
        return ["no audio came out"]
    rate = words / secs
    if rate > 4.2:
        warn.append(f"fast ({rate:.1f} words/s)")
    if rate < 0.9:
        warn.append(f"slow or stalled ({rate:.1f} words/s)")
    if float(np.max(np.abs(raw))) >= 0.999:
        warn.append("clipped before levelling")
    p = longest_pause(raw)
    if p > 1.2:
        warn.append(f"a {p:.1f}s silence inside the line")
    return warn


def silence(seconds):
    return np.zeros(int(round(seconds * SR)), np.float32)


tts = Mithi(job["model_dir"], device="cpu")
for v in VOICES.values():
    for name in [v["speaker"], *v["timbre"]]:
        if name not in tts.voices:
            sys.exit(f"voice {name!r} not in this model ({', '.join(tts.voices)})")

os.makedirs(job["out_dir"], exist_ok=True)
result = {"voices": VOICES, "calls": {}}

for lang, call in job["calls"].items():
    t0 = time.time()
    lines = call["lines"]
    review = os.path.join(job["review_dir"], lang)
    os.makedirs(review, exist_ok=True)
    for old in os.listdir(review):                          # clear earlier review clips
        if old.endswith(".wav"):
            os.remove(os.path.join(review, old))
    parts, turns, voiced, warnings, line_secs = [silence(LEAD)], [], [], [], []
    t = LEAD
    for i, line in enumerate(lines):
        if i:
            prev_amma, this_amma = lines[i - 1]["speaker"] == "amma", line["speaker"] == "amma"
            gap = GAP_FROM_AMMA if prev_amma else GAP_TO_AMMA if this_amma else GAP_THUNAI
            parts.append(silence(gap))
            t += gap
        who = line["speaker"]
        raw = speak(line["text"], lang, who)
        warnings += [f"turn {i + 1}: {w}" for w in checks(line["text"], raw, lang)]
        seg = level(raw)
        sf.write(os.path.join(review, f"{i + 1}-{who}.wav"), seg, SR, subtype="PCM_16")
        voiced.append(True)
        dur = len(seg) / SR
        turns.append([round(t, 3), round(t + dur, 3)])
        line_secs.append(round(dur, 2))
        parts.append(seg)
        t += dur
    parts.append(silence(TAIL))
    track = np.concatenate(parts)

    wav = os.path.join(job["out_dir"], f"{lang}.wav")
    mp3 = os.path.join(job["out_dir"], f"{lang}.mp3")
    sf.write(wav, track, SR, subtype="PCM_16")
    subprocess.run([job["ffmpeg"], "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", str(SR),
                    "-c:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", "-id3v2_version", "0", mp3], check=True)
    sf.write(os.path.join(review, "call.wav"), track, SR, subtype="PCM_16")
    result["calls"][lang] = {
        "mp3": mp3, "bytes": os.path.getsize(mp3), "duration": round(len(track) / SR, 3),
        "turns": turns, "voiced": voiced, "line_seconds": line_secs, "warnings": warnings,
        "seconds_to_make": round(time.time() - t0, 1),
    }
    print(f"  ✓ {lang}  {len(track) / SR:5.1f}s of audio, {os.path.getsize(mp3) / 1024:4.0f} KB"
          f"  ({time.time() - t0:.0f}s){'  ⚠ ' + '; '.join(warnings) if warnings else ''}", flush=True)

json.dump(result, open(os.path.join(job["out_dir"], "result.json"), "w", encoding="utf-8"), indent=1)
