#!/usr/bin/env python3
"""Thunai demo-call audio with AI4Bharat's Indic Parler-TTS — runs offline, on this machine only.

Called by scripts/generate-demo-audio.mjs (npm run voices) with a job file:

    {"model_dir": "...", "ffmpeg": "...", "out_dir": "...", "review_dir": "...", "threads": 6, "seed": 7,
     "calls": {"ta": {"lines": [{"speaker": "thunai", "text": "...", "mood": "happy"}, ...]}, ...}}

and writes <out_dir>/result.json. For each language it makes ONE track with both people
speaking, natural pauses between turns, every line levelled to the same calm loudness,
encoded as a small MP3.

Indic Parler-TTS is steered by a plain-English description of how each line should sound
(voice, emotion, pace, pitch, recording quality). Thunai and Amma are two different named
speakers wherever the model has two women for the language (see VOICES); Telugu has one, so
Amma is an unnamed older-sounding woman there. Each line gets the emotion that fits it.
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

import torch  # noqa: E402

if job.get("threads"):
    torch.set_num_threads(int(job["threads"]))

import soundfile as sf  # noqa: E402
from parler_tts import ParlerTTSForConditionalGeneration  # noqa: E402
from transformers import AutoTokenizer  # noqa: E402

# Named speakers from the model card (women only). Thunai: the language's recommended female
# voice; Amma: the language's other woman — or, where there is none, an unnamed voice.
VOICES = {
    "ta": {"thunai": "Jaya", "amma": "Kavitha"},
    "te": {"thunai": "Lalitha", "amma": None},
    "kn": {"thunai": "Anu", "amma": "Vidya"},
    "ml": {"thunai": "Anjali", "amma": "Anju"},
    "hi": {"thunai": "Divya", "amma": "Rani"},
    "bn": {"thunai": "Aditi", "amma": "Rashmi"},
    "en": {"thunai": "Mary", "amma": "Swapna"},
}

CLEAR = "The recording is very clear audio, close-sounding, with no background noise."
# How each kind of line should sound. {who} is the speaker's name.
MOODS = {
    # Thunai: a warm, caring young woman — bright when greeting, gentle when asking, happy at the end
    "happy": "{who} speaks in a happy, warm and expressive tone, at a moderate pace with a slightly high pitch. " + CLEAR,
    "caring": "{who} speaks in a gentle, caring and conversational tone, at a moderate pace with a moderate pitch. " + CLEAR,
    # Amma: an older woman, unhurried and soft
    "calm": "{who} speaks slowly in a calm, soft and warm conversational tone, with a low pitch. " + CLEAR,
}
UNNAMED_AMMA = "An older female speaker speaks slowly in a calm, soft and warm conversational tone, with a low-pitched voice. " + CLEAR

TARGET_RMS = 10 ** (-21 / 20)      # speech level ≈ −21 dBFS: calm and clear, never loud
PEAK = 10 ** (-3 / 20)             # peaks stay below −3 dBFS
OUT_SR = 24000                     # what the MP3s use (plenty for speech, small files)
LEAD, TAIL = 0.35, 0.45
GAP_THUNAI = 0.55
GAP_TO_AMMA, GAP_FROM_AMMA = 0.7, 0.5   # Amma takes a moment to answer; Thunai replies promptly
FADE = 0.012


def description(lang, who, mood):
    name = VOICES[lang][who]
    if name is None:
        return UNNAMED_AMMA
    return MOODS[mood].format(who=name)


def trim(x, sr):
    """Cut the silence the model leaves before and after the words (keep 60 ms each side)."""
    frame = int(sr * 0.01)
    loud = [i for i in range(0, len(x) - frame, frame) if np.sqrt(np.mean(x[i:i + frame] ** 2)) > 0.008]
    if not loud:
        return x
    a = max(0, loud[0] - int(sr * 0.06))
    b = min(len(x), loud[-1] + frame + int(sr * 0.06))
    return x[a:b]


def voiced_rms(x, sr):
    frame = int(sr * 0.02)
    tot = n = 0.0
    for i in range(0, max(0, len(x) - frame), frame):
        f = x[i:i + frame]
        if float(np.sqrt(np.mean(f * f))) > 0.01:
            tot += float(np.sum(f * f))
            n += len(f)
    return (tot / n) ** 0.5 if n else 0.0


def level(x, sr):
    rms, peak = voiced_rms(x, sr), float(np.max(np.abs(x))) if len(x) else 0.0
    if rms and peak:
        x = x * min(TARGET_RMS / rms, PEAK / peak)
    f = int(sr * FADE)
    if len(x) > 2 * f:
        ramp = np.linspace(0.0, 1.0, f, dtype=np.float32)
        x[:f] *= ramp
        x[-f:] *= ramp[::-1]
    return x.astype(np.float32)


def longest_pause(x, sr):
    frame = int(sr * 0.02)
    quiet = [float(np.sqrt(np.mean(x[i:i + frame] ** 2))) < 0.004 for i in range(0, max(0, len(x) - frame), frame)]
    best = run = 0
    for q in quiet:
        run = run + 1 if q else 0
        best = max(best, run)
    return best * 0.02


def checks(text, x, sr):
    """Warning signs of a bad take (mumbling, cut-offs, long stalls) — they don't replace listening."""
    secs = len(x) / sr
    chars = len(text.replace(" ", ""))
    warn = []
    if not secs:
        return ["no audio came out"]
    cps = chars / secs
    if cps > 22:
        warn.append(f"rushed or cut short ({cps:.0f} characters/s)")
    if cps < 5:
        warn.append(f"too slow or extra sounds ({cps:.0f} characters/s)")
    p = longest_pause(x, sr)
    if p > 1.0:
        warn.append(f"a {p:.1f}s silence inside the line")
    return warn


model = ParlerTTSForConditionalGeneration.from_pretrained(job["model_dir"]).eval()
tok = AutoTokenizer.from_pretrained(job["model_dir"])
desc_tok = AutoTokenizer.from_pretrained(os.path.join(job["model_dir"], "description-tokenizer"))
SR = model.config.sampling_rate


@torch.no_grad()
def say(text, desc, seed):
    torch.manual_seed(seed)
    d = desc_tok(desc, return_tensors="pt")
    p = tok(text, return_tensors="pt")
    audio = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                           prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
    return trim(audio.cpu().numpy().squeeze().astype(np.float32), SR)


def silence(seconds):
    return np.zeros(int(round(seconds * SR)), np.float32)


os.makedirs(job["out_dir"], exist_ok=True)
result = {"voices": VOICES, "moods": MOODS, "unnamed_amma": UNNAMED_AMMA, "calls": {}}
base_seed = int(job.get("seed", 7))

for lang, call in job["calls"].items():
    t0 = time.time()
    lines = call["lines"]
    review = os.path.join(job["review_dir"], lang)
    os.makedirs(review, exist_ok=True)
    for old in os.listdir(review):
        if old.endswith(".wav"):
            os.remove(os.path.join(review, old))
    parts, turns, voiced, warnings, used = [silence(LEAD)], [], [], [], []
    t = LEAD
    for i, line in enumerate(lines):
        if i:
            prev_amma, this_amma = lines[i - 1]["speaker"] == "amma", line["speaker"] == "amma"
            gap = GAP_FROM_AMMA if prev_amma else GAP_TO_AMMA if this_amma else GAP_THUNAI
            parts.append(silence(gap))
            t += gap
        desc = description(lang, line["speaker"], line["mood"])
        # up to three takes: keep the first that passes the automatic checks
        best, best_warn = None, None
        for attempt in range(3):
            x = say(line["text"], desc, base_seed + 101 * i + 1009 * attempt)
            w = checks(line["text"], x, SR)
            if best is None or len(w) < len(best_warn):
                best, best_warn = x, w
            if not w:
                break
        warnings += [f"turn {i + 1}: {w}" for w in best_warn]
        seg = level(best, SR)
        sf.write(os.path.join(review, f"{i + 1}-{line['speaker']}.wav"), seg, SR, subtype="PCM_16")
        used.append(desc)
        voiced.append(True)
        dur = len(seg) / SR
        turns.append([round(t, 3), round(t + dur, 3)])
        parts.append(seg)
        t += dur
    parts.append(silence(TAIL))
    track = np.concatenate(parts)

    wav = os.path.join(job["out_dir"], f"{lang}.wav")
    mp3 = os.path.join(job["out_dir"], f"{lang}.mp3")
    sf.write(wav, track, SR, subtype="PCM_16")
    subprocess.run([job["ffmpeg"], "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", str(OUT_SR),
                    "-c:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", "-id3v2_version", "0", mp3], check=True)
    sf.write(os.path.join(review, "call.wav"), track, SR, subtype="PCM_16")
    result["calls"][lang] = {
        "mp3": mp3, "bytes": os.path.getsize(mp3), "duration": round(len(track) / SR, 3),
        "turns": turns, "voiced": voiced, "descriptions": used, "warnings": warnings,
        "seconds_to_make": round(time.time() - t0, 1),
    }
    print(f"  ✓ {lang}  {len(track) / SR:5.1f}s of audio, {os.path.getsize(mp3) / 1024:4.0f} KB"
          f"  ({time.time() - t0:.0f}s){'  ⚠ ' + '; '.join(warnings) if warnings else ''}", flush=True)

json.dump(result, open(os.path.join(job["out_dir"], "result.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
