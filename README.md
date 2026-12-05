# THUNAI — early-access website

**Thunai · a companion for your parents.** Warm editorial minimalism, built with
Next.js 16 (App Router), React 19 and TypeScript.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build — first makes any missing demo audio, if Mithi is set up here
npm run start        # serve the production build
npm run typecheck
npm run qa           # end-to-end QA against a running server (see below)
npm run db:migrate   # create the database tables in Supabase (needs SUPABASE_DB_URL in .env.local)
npm run db:check     # check the website can see every table
npm run voices:setup # one-time: install Indic Parler-TTS for the demo audio (≈ 6 GB) — see “Voice demo”
npm run voices       # make the demo call's audio on its own (npm run build also does this)
```

Deployment, environment variables, rollback, monitoring and privacy operations: **[DEPLOYMENT.md](DEPLOYMENT.md)**.
Legal & privacy status, open items and what needs a lawyer: **[COMPLIANCE_REVIEW.md](COMPLIANCE_REVIEW.md)**.

## What’s on the site

| Section | |
|---|---|
| Hero | “A little care can mean everything to அம்மா.” Approved logo, CSS-3D phone with a live call, voice waves, glass cards, quiet six-language preview |
| Voice demo | A 4-turn scripted check-in in seven languages (Tamil, Telugu, Kannada, Malayalam, Hindi, Bengali, English): one pre-recorded MP3 per language, play / pause / progress / replay, transcript and phone subtitles that follow the audio. **Never autoplays.** A language without audio shows “Audio unavailable” instead of a Play button. Clearly labelled as a demo |
| How it works · Features · Family dashboard (DEMO data) · Privacy & dignity · FAQ · Early access | |
| Cookie banner | Accept all / Reject non-essential / Customize (equal weight), nothing optional before consent, “Cookie Settings” in every footer |
| `/privacy-policy` · `/terms-and-conditions` · `/cookie-policy` | Drafts written for Indian law — **not yet reviewed by a lawyer**; missing company details show as highlighted placeholders |
| `/parent-consent` | The parent’s own consent (or a parent with a helper present). A family member alone cannot submit it |
| `/data-deletion` · `/contact` | Data requests (delete, withdraw, access, correct, nominate, grievance) and contact / Grievance Officer details |
| `/privacy`, `/terms` | Permanent redirects to the new addresses |

## Structure

```
app/
  layout.tsx · page.tsx · globals.css     fonts, metadata (SEO), section order, design system
  privacy-policy/ terms-and-conditions/ cookie-policy/ parent-consent/ data-deletion/ contact/
  not-found error global-error
  sitemap.ts · robots.ts                  generated from lib/site.ts
  api/early-access/route.ts               validated, rate-limited, spam-filtered sign-up → Supabase (3 consents, versioned)
  api/parent-consent · api/data-requests  same protections; return only a reference number
  api/consent/cookies                     anonymous log of cookie choices (no IP)
  api/admin/*                             token-protected: request queue, verify, export, withdraw, erase, retention
  api/health/route.ts                     uptime check
styles/                                   phone · hero · demo · how · features · dashboard · early-access · legal
components/
  ui/          Phone3D, Waveform (CSS), Logo, MotionProvider, lazyOnVisible
  hero/ demo/ how/ features/ dashboard/ early-access/ legal/ consent/ privacy/
  sections/    one file per page section
  Analytics.tsx · StructuredData.tsx · Nav.tsx · Motion.tsx
lib/
  site.ts      name, URL, SEO copy, legal details (from env)
  conversation.ts · phrases.ts · faq.ts
  early-access.ts (Zod schema, loaded on demand) · early-access-options.ts
  analytics.ts · supabase.ts (server-only) · rate-limit.ts (server-only) · api-guard.ts · admin.ts
  legal/       company.ts (all details from env), versions.ts, consent-texts.ts, retention.ts, hash.ts
  consent/     cookies.ts (consent cookie)       privacy/  schemas.ts, options.ts
scripts/qa.mjs                            QA suite (puppeteer-core + your Chrome)
supabase/migrations/0001_early_access.sql · 0002_privacy_management.sql
archive/                                  untouched snapshots taken before Phases 2, 3 and 4
```

## Performance

- Animation runs on the compositor: phone float, cards, medallion and waveform are CSS
  keyframes with constant values (Chrome can’t composite keyframes that use CSS variables).
  Phones pause their animations while off-screen. Motion is used only for interaction
  (pointer tilt, crossfades) via `LazyMotion` + `m` components.
- CSS is inlined (`experimental.inlineCss`) — no render-blocking stylesheet request.
- Only the Latin fonts and Tamil (used in the headline) are preloaded; other scripts load on use.
- The demo, How it works and the form are server-rendered in full (content is in the HTML)
  but **hydrate lazily** as they near the viewport. The form’s validation library loads
  when someone starts the form.
- The feature cards and dashboard are server components with tiny client islands.

## SEO

Title, description, canonical, Open Graph + Twitter card with a 1200×630 brand image
(`public/og.jpg`), `sitemap.xml`, `robots.txt`, JSON-LD (Organization, WebSite, FAQPage),
`lang="en-IN"`, one H1 and a clean heading order. Previews and local builds are `noindex`
automatically; only the domain in `NEXT_PUBLIC_SITE_URL` is indexable.

## Analytics (privacy-conscious)

Plausible, loaded only if `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is set **and** the visitor has accepted
analytics cookies **and** hasn’t enabled Do Not Track / Global Privacy Control. Until then no
analytics script loads and no event leaves the browser. Traffic sources and device categories
come from the standard page view.

| Event | Properties |
|---|---|
| CTA Click | `cta` (join, hear_demo), `location` (nav, hero, mobile_menu, faq, footer) |
| Language Select | `lang`, `context` (hero, demo) |
| Demo Play · Demo Complete | `lang` |
| Form Start | — |
| Registration Success · Registration Not Saved | `reason` (not_configured, rate_limited, server, network) |

`lib/analytics.ts` only lets these keys through, with short slug values — names, numbers,
cities, form answers and Amma’s medicine answers in the demo can never be sent. The QA suite
scans every event to prove it.

## Security & privacy

Security headers (CSP, HSTS, nosniff, frame-deny, referrer & permissions policies) on every
route. Sign-up API: same-origin check, size limit, Zod validation, honeypot + time-trap, rate
limit (5 / 10 min / IP), `no-store`. Supabase keys are server-only (`server-only` guard) and
verified absent from the browser bundle. The form collects only name, mobile and parent’s
city (required) — no medical details — with three separate, unticked boxes: privacy acknowledgement
(18+), service contact, and optional marketing. Each stored consent records the wording version and a
hash of the exact text shown.
Details and caveats in DEPLOYMENT.md.

## QA suite

`npm run qa` (or `npm run qa -- https://your-url`) runs 116 checks (112 while a database is connected — the 4 real-submission checks are skipped so no test row is written): page health and icons, navigation &
CTAs, hero language preview, voice demo (seven languages × four turns, Play only where a working
audio file made from the exact text exists, “Audio unavailable” otherwise, no autoplay, keyboard; with
audio also playback, subtitle sync, pause / resume, replay, language switch mid-call and the end of the call), form validation & honest failure, analytics privacy,
cookie consent (no analytics before consent, equal-weight buttons, settings dialog), legal pages and
redirects, parent-consent and data-request rules, admin API hidden, 404 page, the family line illustrations, the dashboard preview's tabs, 7 screen widths (360–1440) with touch, and reduced motion. With a database
connected it skips the real submission unless `QA_ALLOW_WRITE=1`.

## Voice demo

**The call.** Four turns (`lib/demo-call.ts`): Thunai greets Amma, asks about the tablet her doctor
prescribed, Amma answers, Thunai acknowledges. Everyday, contracted speech (சாப்டீங்களா, ఒంట్లో,
तबीयत) mixed with the English words families use (doctor, tablet, call, OK) — written in the
language's own script (டாக்டர், डॉक्टर), as the model's own samples are, so they're said the Indian
way rather than by its American-English pronouncer.
This is colloquial wording, **not tested regional slang** — a native speaker must sign it off.
Medical safety is unchanged: Thunai never suggests medicines, doses or treatment.

**The voice: Mithi v1 Flash** (Apache-2.0, 99 M parameters, 11 Indian languages, two voices).
Thunai is **Charvi** (female), a little livelier than the model's default (wider pitch movement, the
natural slowing at the end of a phrase; Kannada and Malayalam slightly slower, as the model reads them
fast). **Amma speaks too**, in an older voice made from the same model — it has only one female voice,
and the site says so: three semitones lower, ~15% slower, calmer intonation and a darker timbre (a
quarter of the male voice's colour). All of it is done in the model's own prosody before synthesis,
not by pitch-shifting the audio afterwards (`scripts/mithi/make_demo_audio.py`).
The model came from its original publisher, `Oomni/mithi-v1-flash`; the link we were given,
`ankur-mourya-2026/mithi-v1-flash`, is a byte-identical copy (81 of 83 files identical — only the
README and `.gitattributes` differ). Its Python code was read before use: no network access, no
pickle loading, weights in safetensors.

**Making the audio — offline, once, on your machine** (the model never runs in the browser and no
paid service is called):

1. `npm run voices:setup` — one-time, ≈ 6 GB in `~/.cache/thunai-parler` (nothing system-wide):
   Python 3.12 + PyTorch + torchaudio + ffmpeg from conda-forge (PyPI has no current PyTorch for
   Intel Macs), parler-tts and audiotools pinned to reviewed commits, and **AI4Bharat's Indic
   Parler-TTS** (Apache-2.0) pinned to a revision. The model is gated: sign in at huggingface.co,
   accept its terms on its page, run `hf auth login` once (the token stays on your Mac, never in
   this project), then run the setup. No API key and no paid service — it all runs offline.
   Each line is described to the model in plain words — a named voice per person and an emotion
   per line (`scripts/parler/make_demo_audio.py`, `MOODS` in `lib/demo-call.ts`).
   *(The audio currently in the project was made with the earlier Mithi v1 Flash setup in
   `scripts/mithi/`; it is replaced the first time `npm run voices` runs with Indic Parler-TTS.)*
2. `npm run voices` — one MP3 per language in `public/audio/demo/` (mono, 24 kHz, 64 kbps — about
   15–20 s and ~150 KB each) and `lib/demo-audio.json` with each turn's start and end. Every line is
   levelled to the same calm loudness (≈ −21 dBFS speech, peaks below −3 dBFS), so all seven
   languages play equally softly. Automatic checks flag lines that are too fast, stalled or clipped.
3. Open `voice-review/index.html` and have a native speaker check every line.

**It's part of the build.** `npm run build` runs `npm run voices` first (in a mode that never fails
and never installs anything): where the setup exists it makes any missing or out-of-date audio — only
the languages whose wording changed, so an up-to-date build adds a second or two — then builds. On a
machine without the setup, and always on build servers (`CI`, Vercel, Netlify, Cloudflare Pages), it
prints a one-line note and builds with the MP3s already in `public/audio/demo`. The 1.5 GB setup is
deliberately **not** part of the build, so deploys stay fast. **Commit `public/audio/demo/` and
`lib/demo-audio.json`** after generating — that is what the deployed site plays.

Audio is used only if it was made from exactly the current text, so an edited line never plays stale
audio — that language shows “Audio unavailable” until `npm run voices` is run again.

**The player.** One `<audio>` element: Play / Pause, a progress bar with time, Replay from the start.
Changing language stops the current audio and waits for Play. If a file is missing or fails to load,
the Play button is replaced by a plain “Audio unavailable” line — the transcript stays readable.

**Generated** (5 Dec 2026, Oomni/mithi-v1-flash @ 94bc455; voices v2): all seven languages, both
people speaking, 15.6–18.3 s each, 123–143 KB (mono MP3, 24 kHz, 64 kbps). No automatic warnings.
Every line −21.4 to −22.0 dBFS (0.6 dB spread across all 28 lines). Measured pitch: Thunai typically
238–264 Hz with ~4.4–5.0 semitones of movement (up from ~3.9 before — livelier); Amma 154–190 Hz,
4–8 semitones lower than Thunai, with calmer movement.

**Verified** in Chrome, desktop and phone emulation: every language plays its own MP3 at the right
length, and jumping into each of the four turns highlights that line, shows it on the phone, and
marks the right person as speaking (Thunai on turns 1, 2, 4; Amma on turn 3); no autoplay; Play starts within ~0.3 s; pause / resume;
replay; changing language mid-call stops the audio; end of call shows “Play again” and the family
update. Missing or stale audio shows “Audio unavailable” with no Play button (tested with a deliberately
missing file). **Not yet verified:** pronunciation and naturalness — no one has listened yet; use
`voice-review/index.html` with a native speaker of each language — and playback in Safari / on iPhones.

## Before launch

- [ ] Make the demo audio (`npm run voices:setup` once, then `npm run build`), listen, and commit `public/audio/demo/` + `lib/demo-audio.json`
- [ ] Native-speaker sign-off of the wording and the generated audio in all seven languages (voice-review/index.html), and a playback check per device
- [ ] Lawyer review of every legal page and the items in COMPLIANCE_REVIEW.md; fill the company env vars;
      only then set `NEXT_PUBLIC_LEGAL_REVIEW_COMPLETE=true`
- [ ] Retention periods approved and configured; retention purge scheduled
- [ ] Phone (OTP) verification for parent consent before any call is placed
- [ ] Connect Supabase and run the production settings check in DEPLOYMENT.md
- [ ] Confirm product claims in the copy match what will ship
