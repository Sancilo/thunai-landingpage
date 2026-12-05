#!/usr/bin/env node
/**
 * THUNAI QA suite — end-to-end checks against a running server.
 *
 *   npm run build && npm run start          (in one terminal)
 *   npm run qa                              (defaults to http://localhost:3000)
 *   npm run qa -- https://staging.example   (or any URL)
 *
 * Uses your installed Google Chrome via puppeteer-core (set CHROME_PATH if it
 * lives elsewhere). Exits non-zero if any check fails.
 */
import { readFileSync } from "node:fs";
import puppeteer from "puppeteer-core";

const BASE = (process.argv[2] || process.env.QA_URL || "http://localhost:3000").replace(/\/+$/, "");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTHS = [360, 390, 430, 768, 1024, 1280, 1440];
const TA_GREETING = "வணக்கம் அம்மா! எப்படி இருக்கீங்க? இன்னைக்கு உடம்பு எல்லாம் ஓகேவா?";
const PII = ["Priya", "Raman", "98765", "43210", "Coimbatore", "medicine", "tablet", "taken", "notYet", "declined"];

// the cookie-consent version, read from the source so the QA stays in step with it
const COOKIE_VERSION = readFileSync(new URL("../lib/legal/versions.ts", import.meta.url), "utf8").match(/cookieConsent:\s*"([^"]+)"/)[1];
const results = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));
function check(area, name, pass, detail = "") {
  results.push({ area, name, pass: !!pass, detail });
  console.log(`${pass ? "  ✓" : "  ✗"} ${name}${detail ? ` — ${detail}` : ""}`);
}
const section = t => console.log(`\n▸ ${t}`);
/** wait until a smooth scroll has settled, then report where the element sits */
async function settledTop(page, sel) {
  let prev = null;
  for (let k = 0; k < 30; k++) {
    await sleep(150);
    const y = await page.evaluate(() => scrollY);
    if (prev !== null && Math.abs(y - prev) < 1) break;
    prev = y;
  }
  return page.$eval(sel, el => Math.round(el.getBoundingClientRect().top));
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
const ip = () => `10.${(Math.random() * 250) | 0}.${(Math.random() * 250) | 0}.${(Math.random() * 250) | 0}`;

async function open(path = "/", { width = 1440, height = 900, mobile = false, reducedMotion = false, expect404 = false, banner = false, init = null } = {}) {
  // a first visit gets its own cookie jar, so choices made on other pages can't hide the banner
  const page = banner ? await (await browser.createBrowserContext()).newPage() : await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(`pageerror: ${e.message}`));
  page.on("console", m => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (/Failed to load resource.*(503|429)/.test(t)) return; // the form's honest "not configured" / rate-limit replies
    if (expect404 && /Failed to load resource.*404/.test(t)) return; // the 404 page's own status
    errors.push(t);
  });
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": ip() }); // isolate the API rate limiter per run
  await page.setViewport({ width, height, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  if (reducedMotion) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  if (init) await page.evaluateOnNewDocument(init);
  if (!banner) {
    // most checks start with a stored "reject non-essential" choice so the banner doesn't cover the page
    const u = new URL(BASE);
    await page.setCookie({ name: "thunai_consent", value: encodeURIComponent(JSON.stringify({ v: COOKIE_VERSION, id: "00000000-0000-4000-8000-000000000000", t: Date.now(), analytics: false, functional: false, advertising: false })), domain: u.hostname, path: "/" });
  }
  const res = await page.goto(BASE + path, { waitUntil: "networkidle0", timeout: 60000 });
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach(e => e.classList.add("is-in")));
  return { page, errors, status: res?.status() ?? 0 };
}

/* ── demo audio: which languages have audio made from today's exact text ── */
const DEMO_AUDIO = JSON.parse(readFileSync(new URL("../lib/demo-audio.json", import.meta.url), "utf8"));
const { DEMO_LANGS, callText } = await import("../lib/demo-call.ts");
const { textHash } = await import("../lib/voice-hash.ts");
const RECORDED = DEMO_LANGS.map(l => l.code).filter(c => DEMO_AUDIO.tracks[c]?.hash === textHash(callText(c)));
const STALE = Object.keys(DEMO_AUDIO.tracks).filter(c => !RECORDED.includes(c));
const LANG_SCRIPT = { ta: /[\u0B80-\u0BFF]/, te: /[\u0C00-\u0C7F]/, kn: /[\u0C80-\u0CFF]/, ml: /[\u0D00-\u0D7F]/, hi: /[\u0900-\u097F]/, bn: /[\u0980-\u09FF]/, en: /^[\x20-\x7E’]+$/ };
/** runs before the page: records every audio element the page makes and every play() */
function hookAudio() {
  window.__media = []; window.__plays = 0;
  const A = window.Audio;
  window.Audio = function (...a) { const el = new A(...a); window.__media.push(el); return el; };
  window.Audio.prototype = A.prototype;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { window.__plays++; return play.call(this); };
}
const demoState = page => page.evaluate(() => {
  const a = window.__media.find(x => x.getAttribute("src"));
  const now = document.querySelector(".tx__row.is-now");
  return {
    btn: document.querySelector(".dctl__play")?.textContent.trim() ?? null, na: document.querySelector(".dctl--na")?.textContent ?? "",
    phone: document.querySelector(".incall__status")?.textContent ?? "", sub: document.querySelector(".incall__text")?.textContent ?? null,
    row: now ? +now.dataset.i : -1, rowText: now?.querySelector(".tx__text")?.textContent ?? null, live: !!document.querySelector(".tx__live"),
    bar: document.querySelector(".dctl__bar i")?.style.transform ?? "", time: document.querySelector(".dctl__time")?.textContent ?? "",
    fam: !!document.querySelector(".fam"), playing: window.__media.filter(x => !x.paused).length, plays: window.__plays,
    t: a ? +a.currentTime.toFixed(2) : 0,
  };
});

/* ───────────────────────── 1. page health ───────────────────────── */
section("Page health");
{
  const { page, errors, status } = await open("/");
  check("health", "home page responds 200", status === 200, String(status));
  const h = await page.evaluate(() => {
    const levels = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map(e => +e.tagName[1]);
    let skips = 0; for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) skips++;
    const ids = new Set(); let dup = 0; document.querySelectorAll("[id]").forEach(e => { if (ids.has(e.id)) dup++; ids.add(e.id); });
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent));
    const faq = ld.flatMap(d => d["@graph"] || [d]).find(n => n["@type"] === "FAQPage");
    return {
      h1: document.querySelectorAll("h1").length, skips, dup,
      noAlt: [...document.querySelectorAll("img")].filter(i => !i.hasAttribute("alt")).length,
      unnamedButtons: [...document.querySelectorAll("button")].filter(b => !(b.textContent.trim() || b.getAttribute("aria-label"))).length,
      brokenAnchors: [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute("href").slice(1)).filter(id => id && !document.getElementById(id)),
      faqQuestions: faq?.mainEntity?.length ?? 0, faqOnPage: document.querySelectorAll(".qa").length,
      lang: document.documentElement.lang,
    };
  });
  check("health", "exactly one h1", h.h1 === 1, `${h.h1}`);
  check("health", "heading levels never skip", h.skips === 0, `${h.skips} skips`);
  check("health", "no duplicate ids", h.dup === 0, `${h.dup}`);
  check("health", "every image has alt text", h.noAlt === 0, `${h.noAlt} missing`);
  check("health", "every button has an accessible name", h.unnamedButtons === 0);
  check("health", "every in-page link has a target", h.brokenAnchors.length === 0, h.brokenAnchors.join(", "));
  check("health", "FAQ structured data matches the page", h.faqQuestions > 0 && h.faqQuestions === h.faqOnPage, `${h.faqQuestions} questions`);
  check("health", "document language is en-IN", h.lang === "en-IN", h.lang);
  check("health", "no console or script errors on load", errors.length === 0, errors.slice(0, 2).join(" | "));
  // favicon, app icon, Apple icon and manifest icons all point at real images
  const icons = await page.evaluate(async () => {
    const links = [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map(l => l.href);
    const man = document.querySelector('link[rel="manifest"]')?.href;
    const m = man ? await (await fetch(man)).json() : { icons: [] };
    const urls = [...links, ...m.icons.map(i => new URL(i.src, location.href).href), new URL("/favicon.ico", location.href).href];
    const res = await Promise.all(urls.map(async u => { const r = await fetch(u); return { u, ok: r.ok && /^image\//.test(r.headers.get("content-type") || "") }; }));
    return { links: links.length, manifest: !!man, maskable: m.icons.some(i => i.purpose === "maskable"), bad: res.filter(r => !r.ok).map(r => r.u) };
  });
  check("health", "favicon, app icon, Apple icon and manifest icons are all served", icons.links >= 3 && icons.manifest && icons.maskable && icons.bad.length === 0, icons.bad.join(", ") || `${icons.links} icon links + manifest`);
  await page.close();
}

/* ───────────────────────── 2. navigation & CTAs ───────────────────────── */
section("Navigation & calls to action");
{
  const { page } = await open("/");
  const links = await page.$$eval(".nav__links a", as => as.map(a => a.getAttribute("href")));
  for (const href of links) {
    await page.click(`.nav__links a[href="${href}"]`);
    const top = await settledTop(page, href);
    check("nav", `nav "${href}" scrolls to its section`, top > -60 && top < 220, `section top at ${top}px`);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.click('.hero__cta [data-cta="join"]');
  const ea = await settledTop(page, "#early-access");
  check("nav", "hero “Join Early Access” reaches the form", ea > -60 && ea < 220, `${ea}px`);
  const cta = await page.evaluate(() => (window.__thunaiEvents || []).filter(e => e.name === "CTA Click"));
  check("analytics", "CTA click recorded with location", cta.some(e => e.props.cta === "join" && e.props.location === "hero"), JSON.stringify(cta.at(-1)?.props ?? {}));
  await page.close();

  const m = await open("/", { width: 390, height: 844, mobile: true });
  await m.page.tap(".burger");
  await sleep(300);
  const opened = await m.page.$eval("#m-menu", el => !el.hidden);
  await m.page.keyboard.press("Escape");
  await sleep(200);
  const closed = await m.page.$eval("#m-menu", el => el.hidden);
  check("nav", "mobile menu opens on tap and closes with Escape", opened && closed);
  await m.page.tap(".burger"); await sleep(250);
  await m.page.tap('#m-menu a[href="#features"]'); await sleep(1400);
  const afterLink = await m.page.$eval("#m-menu", el => el.hidden);
  check("nav", "choosing a mobile menu link closes the menu", afterLink);
  await m.page.close();
}

/* ───────────────────────── 3. hero language preview ───────────────────────── */
section("Hero language preview");
{
  const { page } = await open("/");
  await page.click('.lpv__b[lang="kn"]');
  await sleep(1200);
  const s = await page.evaluate(() => ({
    pressed: document.querySelector('.lpv__b[lang="kn"]').getAttribute("aria-pressed"),
    phone: document.querySelector(".call__native")?.getAttribute("lang"),
    ev: (window.__thunaiEvents || []).filter(e => e.name === "Language Select").at(-1),
  }));
  check("hero", "choosing ಕನ್ನಡ marks it selected", s.pressed === "true");
  check("hero", "the hero phone switches to Kannada", s.phone === "kn", s.phone);
  check("analytics", "language choice recorded (language + context only)", s.ev?.props?.lang === "kn" && s.ev?.props?.context === "hero" && Object.keys(s.ev.props).length === 2);
  await page.close();
}

/* ───────────────────────── 4. voice demo ───────────────────────── */
section("Voice conversation demo");
{
  const { page, errors } = await open("/", { init: hookAudio });
  await page.$eval("#demo", el => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.waitForSelector(".dctl__play, .dctl--na", { timeout: 20000 });
  await sleep(600);
  const langs = await page.$$eval('[aria-label="Demo language"] [role="radio"]', b => b.map(x => [x.getAttribute("lang"), x.getAttribute("aria-checked")]));
  check("demo", "seven languages, Tamil selected first", langs.map(l => l[0]).join() === "ta,te,kn,ml,hi,bn,en" && langs[0][1] === "true", langs.map(l => l[0]).join(", "));
  let s = await demoState(page);
  check("demo", "nothing plays until Play is pressed (no autoplay)", s.playing === 0 && s.plays === 0);

  // every language: the four-turn call in its own script, and Play only where its audio really exists
  const per = [];
  for (const { code } of DEMO_LANGS) {
    await page.click(`[aria-label="Demo language"] [lang="${code}"]`);
    await sleep(1500); // time for a listed-but-broken file to fail and turn into "unavailable"
    const r = await page.evaluate(() => ({
      rows: [...document.querySelectorAll(".tx__row")].map(x => ({ who: x.classList.contains("tx__row--amma") ? "amma" : "thunai", text: x.querySelector(".tx__text").textContent, gloss: x.querySelector(".tx__gloss")?.textContent ?? "" })),
      play: !!document.querySelector(".dctl__play"), na: document.querySelector(".dctl--na")?.textContent ?? "",
      src: window.__media.find(m => m.getAttribute("src"))?.getAttribute("src") ?? null, playing: window.__media.filter(m => !m.paused).length,
    }));
    const fileOk = r.src ? await page.evaluate(async u => { const x = await fetch(u); return x.ok && /^audio\//.test(x.headers.get("content-type") || ""); }, r.src) : false;
    per.push({ code, ...r, fileOk });
  }
  const shape = per.filter(p => p.rows.map(r => r.who).join() !== "thunai,thunai,amma,thunai" || !p.rows.every(r => LANG_SCRIPT[p.code].test(r.text)) || (p.code !== "en" && !p.rows.every(r => r.gloss)));
  check("demo", "every language: Thunai greets, asks about the tablet, Amma answers, Thunai acknowledges — in its own script", shape.length === 0, shape.map(p => p.code).join(", ") || "7 languages × 4 turns");
  check("demo", "the Tamil call opens with the approved greeting", per[0].rows[0]?.text === TA_GREETING);
  const deadPlay = per.filter(p => p.play && !(p.fileOk && RECORDED.includes(p.code)));
  check("demo", "a Play button appears only where a working audio file made from this exact text exists", deadPlay.length === 0, deadPlay.map(p => p.code).join(", ") || `with audio: ${per.filter(p => p.play).map(p => p.code).join(", ") || "none yet"}`);
  const noAudio = per.filter(p => !p.play);
  check("demo", "languages without audio say “Audio unavailable”, and the call stays readable", noAudio.every(p => /Audio unavailable/.test(p.na) && p.rows.length === 4), noAudio.map(p => p.code).join(", ") || "none");
  check("demo", "switching through all seven languages never starts audio by itself", per.every(p => p.playing === 0) && (await page.evaluate(() => window.__plays)) === 0);
  check("demo", "generated audio matches today's transcript (nothing stale or missing)", STALE.length === 0 && per.filter(p => RECORDED.includes(p.code)).every(p => p.fileOk), STALE.length ? `stale: ${STALE.join(", ")}` : `${RECORDED.length} of 7 languages recorded`);

  await page.click('[aria-label="Demo language"] [lang="ml"]'); await sleep(300);
  await page.focus('[aria-label="Demo language"] [aria-checked="true"]');
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("End");
  const k = await page.evaluate(() => [document.activeElement.getAttribute("lang"), document.querySelector('[aria-label="Demo language"] [aria-checked="true"]').getAttribute("lang")]);
  check("demo", "language picker works with arrow keys / End, focus follows", k.join() === "en,en", k.join(" → "));

  if (RECORDED.length) {
    const lang = RECORDED[0], tr = DEMO_AUDIO.tracks[lang];
    await page.click(`[aria-label="Demo language"] [lang="${lang}"]`); await sleep(800);
    await page.click(".dctl__play");
    await page.waitForFunction(() => window.__media.some(m => !m.paused && m.currentTime > 0), { timeout: 8000 }).catch(() => {});
    await sleep(900);
    s = await demoState(page);
    check("demo", `Play starts the ${lang} call: audio, progress bar and time move`, s.playing === 1 && s.t > 0.3 && /scaleX\(0\.\d*[1-9]/.test(s.bar) && /Pause/.test(s.btn ?? ""), `t=${s.t} · ${s.time}`);
    const expected = t => { let k = -1; tr.turns.forEach(([a], i) => { if (t >= a - 0.02) k = i; }); return k; };
    let bad = 0, n = 0, talkBad = 0;
    for (let i = 0; i < 25; i++) {
      const x = await demoState(page);
      const near = tr.turns.some(([a, z]) => (x.t > a - 0.2 && x.t < a + 0.7) || Math.abs(x.t - z) < 0.2); // the phone subtitle cross-fades
      if (!near && x.playing) {
        n++;
        const e = expected(x.t);
        if (x.row !== e || (e >= 0 && x.sub !== x.rowText)) bad++;
        if ((e >= 0 && tr.voiced[e] && x.t <= tr.turns[e][1]) !== x.live) talkBad++;
      }
      await sleep(200);
    }
    check("demo", "transcript and phone subtitles follow the audio, turn by turn", bad === 0 && n >= 8, `${bad} mismatches in ${n} samples`);
    check("demo", "“speaking” shows exactly while a line is being heard", talkBad === 0, `${talkBad} mismatches`);
    check("demo", "Amma's reply is heard too, in every recorded language", RECORDED.every(c => DEMO_AUDIO.tracks[c].voiced.length === 4 && DEMO_AUDIO.tracks[c].voiced.every(Boolean)) && !!(DEMO_AUDIO.voices || DEMO_AUDIO.parentVoice), DEMO_AUDIO.model ?? "");
    if (DEMO_AUDIO.voices) {
      const same = RECORDED.filter(c => { const v = DEMO_AUDIO.voices[c]; return !v?.thunai || v.thunai === v.amma; });
      check("demo", "Thunai and Amma are two different voices in every language", same.length === 0, same.join(", ") || RECORDED.map(c => `${c}: ${DEMO_AUDIO.voices[c].thunai}/${DEMO_AUDIO.voices[c].amma ?? "unnamed"}`).join(" · "));
    }
    await page.click(".dctl__play"); await sleep(400);
    const t1 = (await demoState(page)).t; await sleep(900); s = await demoState(page);
    check("demo", "Pause holds the call silently at the same point", s.playing === 0 && s.t === t1 && /Resume/.test(s.btn ?? "") && /On hold/.test(s.phone), `t=${t1} → ${s.t}`);
    await page.click(".dctl__play"); await sleep(700); s = await demoState(page);
    check("demo", "Resume carries on from there", s.playing === 1 && s.t > t1 && s.t < t1 + 1.5, `${t1} → ${s.t}`);
    await page.click('.dctl__icon[aria-label="Replay from the start"]'); await sleep(500); s = await demoState(page);
    check("demo", "Replay restarts from the beginning", s.playing === 1 && s.t < 0.9, `t=${s.t}`);
    const other = DEMO_LANGS.map(l => l.code).find(c => c !== lang);
    await page.click(`[aria-label="Demo language"] [lang="${other}"]`); await sleep(700); s = await demoState(page);
    check("demo", "changing language mid-call stops the audio and waits for Play", s.playing === 0 && s.row === -1 && (/Play the call/.test(s.btn ?? "") || /Audio unavailable/.test(s.na)), `${lang} → ${other}`);
    await page.click(`[aria-label="Demo language"] [lang="${lang}"]`); await sleep(700);
    await page.click(".dctl__play"); await sleep(600);
    await page.evaluate(d => { const m = window.__media.find(x => !x.paused); if (m) m.currentTime = Math.max(0, d - 1); }, tr.duration);
    await sleep(2000); s = await demoState(page);
    check("demo", "at the end: “Play again”, “Call ended” and the family update", /Play again/.test(s.btn ?? "") && /Call ended/.test(s.phone) && s.fam && s.playing === 0, `${s.btn} · ${s.phone}`);
    const ev = await page.evaluate(() => (window.__thunaiEvents || []).filter(e => /^Demo/.test(e.name)));
    check("analytics", "demo play + completion recorded (language only)", ev.some(e => e.name === "Demo Play") && ev.some(e => e.name === "Demo Complete") && ev.every(e => Object.keys(e.props).join() === "lang"), ev.map(e => `${e.name}:${e.props.lang}`).join(", "));
  } else {
    console.log("  · no demo audio has been generated yet — playback checks run once `npm run voices` has made it");
  }
  const sel = await page.evaluate(() => (window.__thunaiEvents || []).filter(e => e.name === "Language Select" && e.props.context === "demo"));
  check("analytics", "demo language choice recorded (language + context only)", sel.length > 0 && sel.every(e => Object.keys(e.props).sort().join() === "context,lang"), `${sel.length} events`);
  check("health", "no errors while using the demo", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.close();
}

/* ───────────────────────── 5. early-access form ───────────────────────── */
section("Early-access form");
{
  const { page } = await open("/");
  await page.$eval("#early-access", el => el.scrollIntoView({ behavior: "instant" }));
  await sleep(500);
  await page.focus("#ea-name");
  await page.click('.ff form button[type="submit"]');
  await page.waitForFunction(() => document.activeElement?.classList.contains("ff__summary"), { timeout: 4000 }).catch(() => {});
  const empty = await page.evaluate(() => ({
    summary: document.querySelector(".ff__summary")?.textContent.trim(),
    invalid: [...document.querySelectorAll('.ff [aria-invalid="true"]')].map(e => e.name),
    focus: document.activeElement?.classList.contains("ff__summary"),
    described: [...document.querySelectorAll('.ff [aria-invalid="true"]')].every(e => { const id = e.getAttribute("aria-describedby"); return id && document.getElementById(id.split(" ")[0]); }),
  }));
  check("form", "empty submit flags the 5 required fields", empty.invalid.join() === "fullName,mobile,parentCity,privacyAck,contactConsent", `${empty.summary || "(no summary)"} [${empty.invalid.join()}]`);
  check("a11y", "errors are announced, focused and linked to fields", empty.focus && empty.described);
  await page.type("#ea-name", "Priya Raman");
  await page.waitForFunction(() => /4 fields/.test(document.querySelector(".ff__summary")?.textContent || ""), { timeout: 4000 }).catch(() => {});
  const live = await page.$eval(".ff__summary", e => e.textContent.trim());
  check("form", "errors re-check live while fixing", /4 fields/.test(live), live);
  await page.type("#ea-mobile", "+91 98765 43210");
  await page.type("#ea-city", "Coimbatore");
  await page.click('input[name="preferredLanguage"][value="ta"]');
  await page.click('input[name="features"][value="medicine-reminders"]');
  const defaults = await page.evaluate(() => ["privacyAck", "contactConsent", "marketingConsent"].map(n => document.querySelector(`input[name="${n}"]`)?.checked));
  check("consent", "early access: all three consent boxes start unticked", defaults.every(c => c === false), JSON.stringify(defaults));
  await page.click('input[name="privacyAck"]');
  await page.click('input[name="contactConsent"]');
  await sleep(1600); // like a person — the anti-bot time trap rejects instant submissions
  const storage = (await page.evaluate(async () => (await fetch("/api/health")).json())).storage;
  if (storage === "configured" && !process.env.QA_ALLOW_WRITE) {
    console.log("  • storage is connected — skipping the real submission so no test row is written (set QA_ALLOW_WRITE=1 to include it)");
    await page.close();
  } else {
  await page.click('.ff form button[type="submit"]');
  await page.waitForSelector(".ff__problem, .ff__done", { timeout: 15000 }).catch(() => {});
  await sleep(500);
  const after = await page.evaluate(() => ({
    problem: document.querySelector(".ff__problem")?.textContent ?? "",
    success: !!document.querySelector(".ff__done"),
    kept: document.querySelector("#ea-name")?.value,
    health: null,
  }));
  if (storage === "not_configured") {
    check("form", "without a database: honest “not saved”, no fake success", /not saved/i.test(after.problem) && !after.success, after.problem.slice(0, 60));
    check("form", "the visitor’s details stay in the form", after.kept === "Priya Raman");
  } else {
    check("form", "with a database: registration succeeds", after.success, after.problem.slice(0, 60));
  }
  const events = await page.evaluate(() => window.__thunaiEvents || []);
  const blob = JSON.stringify(events);
  const leaks = PII.filter(p => blob.toLowerCase().includes(p.toLowerCase()));
  check("analytics", "form start and outcome recorded", events.some(e => e.name === "Form Start") && events.some(e => /^Registration/.test(e.name)), events.filter(e => /Form|Registration/.test(e.name)).map(e => e.name + (e.props.reason ? `(${e.props.reason})` : "")).join(", "));
  check("privacy", "no personal, form or medicine data in any analytics event", leaks.length === 0, leaks.length ? `found: ${leaks.join(", ")}` : `${events.length} events scanned`);
  await page.close();
  }
}

/* ───────────────────────── 6. legal + error pages ───────────────────────── */
section("Legal & error pages");
for (const [path, h1, code] of [["/privacy-policy", "Privacy Policy", 200], ["/terms-and-conditions", "Terms & Conditions", 200], ["/cookie-policy", "Cookie Policy", 200], ["/parent-consent", "Thunai calls a parent only with their own consent", 200], ["/data-deletion", "Data requests and deletion", 200], ["/contact", "Contact us", 200], ["/this-page-does-not-exist", "This page has wandered off.", 404]]) {
  const { page, status, errors } = await open(path, { expect404: code === 404 });
  const title = await page.$eval("h1", e => e.textContent.trim()).catch(() => "");
  check("pages", `${path} → ${code} “${h1}”`, status === code && title === h1 && errors.length === 0, `${status} “${title}”`);
  await page.close();
}

/* ───────────────────────── 6b. privacy & consent (Phase 4) ───────────────────────── */
section("Cookie consent");
{
  const { page, errors } = await open("/", { banner: true });
  await page.waitForSelector(".ck", { timeout: 5000 }).catch(() => {});
  const b = await page.evaluate(() => {
    const btns = [...document.querySelectorAll(".ck__act button")];
    const by = t => btns.find(x => x.textContent.trim() === t);
    const acc = by("Accept all"), rej = by("Reject non-essential");
    return { shown: !!document.querySelector(".ck"), labels: btns.map(x => x.textContent.trim()), sameStyle: !!acc && !!rej && acc.className === rej.className, sameSize: !!acc && !!rej && Math.abs(acc.offsetHeight - rej.offsetHeight) < 1, plausible: typeof window.plausible, cookie: document.cookie.includes("thunai_consent") };
  });
  check("cookies", "banner shown on first visit, before any choice", b.shown && !b.cookie);
  check("cookies", "offers Accept all, Reject non-essential and Customize", ["Accept all", "Reject non-essential", "Customize"].every(l => b.labels.includes(l)), b.labels.join(" · "));
  check("cookies", "Reject is exactly as prominent as Accept (no dark pattern)", b.sameStyle && b.sameSize);
  check("cookies", "no analytics loaded before consent", b.plausible === "undefined");
  await page.evaluate(() => [...document.querySelectorAll(".ck__act button")].find(x => x.textContent.trim() === "Reject non-essential").click());
  await sleep(400);
  const after = await page.evaluate(() => ({ banner: !!document.querySelector(".ck"), c: JSON.parse(decodeURIComponent(document.cookie.split("; ").find(x => x.startsWith("thunai_consent=")).split("=")[1])) }));
  check("cookies", "Reject stores analytics=off and closes the banner", !after.banner && after.c.analytics === false && after.c.advertising === false);
  await page.evaluate(() => document.querySelector(".foot__cookie").scrollIntoView());
  await page.click(".foot__cookie");
  await page.waitForSelector(".ckp__dialog", { timeout: 3000 }).catch(() => {});
  const dlg = await page.evaluate(() => {
    const d = document.querySelector(".ckp__dialog");
    return { open: !!d, modal: d?.getAttribute("aria-modal"), focusInside: d?.contains(document.activeElement), sw: document.querySelector(".ckp .sw input")?.checked, unused: [...document.querySelectorAll(".ckp__tag--unused")].length };
  });
  check("cookies", "footer “Cookie Settings” reopens preferences (modal, focus moved inside)", dlg.open && dlg.modal === "true" && dlg.focusInside);
  check("cookies", "analytics switch reflects saved choice; unused categories shown as not used", dlg.sw === false && dlg.unused === 2);
  await page.keyboard.press("Escape"); await sleep(300);
  check("a11y", "Escape closes the cookie dialog", await page.evaluate(() => !document.querySelector(".ckp__dialog")));
  await page.click(".foot__cookie"); await page.waitForSelector(".ckp__dialog");
  await page.evaluate(() => [...document.querySelectorAll(".ckp__act button")].find(x => x.textContent.trim() === "Accept all").click());
  await sleep(300);
  const acc = await page.evaluate(() => JSON.parse(decodeURIComponent(document.cookie.split("; ").find(x => x.startsWith("thunai_consent=")).split("=")[1])));
  check("cookies", "Accept all from settings stores analytics=on (advertising stays off)", acc.analytics === true && acc.advertising === false);
  check("health", "no errors in the consent flow", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.close();

  for (const w of [360, 430]) {
    const m = await open("/", { width: w, height: 780, mobile: true, banner: true });
    await m.page.waitForSelector(".ck");
    const mb = await m.page.evaluate(() => {
      const r = document.querySelector(".ck__in").getBoundingClientRect();
      const btns = [...document.querySelectorAll(".ck__act button")];
      const box = t => btns.find(b => b.textContent.trim() === t).getBoundingClientRect();
      const acc = box("Accept all"), rej = box("Reject non-essential");
      return { fits: r.left >= 0 && r.right <= document.documentElement.clientWidth, small: btns.filter(b => b.getBoundingClientRect().height < 40).length, equal: Math.abs(acc.width - rej.width) < 1 && Math.abs(acc.height - rej.height) < 1, w: Math.round(acc.width) };
    });
    check("cookies", `${w}px: banner fits, ≥40px buttons, Accept and Reject the same size`, mb.fits && mb.small === 0 && mb.equal, `buttons ${mb.w}px wide`);
    await m.page.close();
  }
}

section("Legal pages & privacy forms");
{
  for (const [from, to] of [["/privacy", "/privacy-policy"], ["/terms", "/terms-and-conditions"]]) {
    const res = await fetch(BASE + from, { redirect: "manual" });
    check("legal", `${from} permanently redirects to ${to}`, res.status === 308 && new URL(res.headers.get("location"), BASE).pathname === to, `${res.status} → ${res.headers.get("location")}`);
  }
  const { page } = await open("/privacy-policy");
  const lp = await page.evaluate(() => ({ tabs: document.querySelectorAll(".lg-tabs a").length, current: document.querySelector(".lg-tabs a[aria-current=page]")?.textContent, toc: document.querySelectorAll(".lg__toc a").length, broken: [...document.querySelectorAll(".lg__toc a")].filter(a => !document.querySelector(a.getAttribute("href"))).length, ph: document.querySelectorAll("mark.ph").length, review: !!document.querySelector(".lg__draft"), version: /Version 2026/.test(document.querySelector(".lg__updated")?.textContent || "") }));
  check("legal", "legal tabs link all 6 pages, current page marked", lp.tabs === 6 && lp.current === "Privacy Policy");
  check("legal", "contents list jumps to real sections", lp.toc > 10 && lp.broken === 0, `${lp.toc} entries`);
  check("legal", "missing company details show as marked placeholders, with a review banner", lp.review && lp.ph > 0, `${lp.ph} placeholders`);
  check("legal", "document version shown", lp.version);
  await page.close();

  const foot = await open("/");
  const fl = await foot.page.evaluate(() => [...document.querySelectorAll(".foot a, .foot button")].map(a => a.getAttribute("href") || a.textContent.trim()));
  check("legal", "home footer links every legal page + Cookie Settings", ["/privacy-policy", "/terms-and-conditions", "/cookie-policy", "/parent-consent", "/data-deletion", "/contact", "Cookie Settings"].every(x => fl.includes(x)));
  await foot.page.close();

  const pc = await open("/parent-consent");
  await pc.page.click('input[name="filledBy"][value="family"]'); await sleep(200);
  const fam = await pc.page.evaluate(() => ({ stop: !!document.querySelector(".pc-stop"), submit: !!document.querySelector(".pc button[type=submit]") }));
  check("consent", "a family member alone cannot submit parent consent", fam.stop && !fam.submit);
  await pc.page.click('input[name="filledBy"][value="guardian"]'); await sleep(200);
  check("consent", "guardians are routed to verification, not the form", await pc.page.evaluate(() => !!document.querySelector(".pc-stop") && !document.querySelector(".pc button[type=submit]")));
  await pc.page.click('input[name="filledBy"][value="self"]'); await sleep(200);
  const pd = await pc.page.evaluate(() => [...document.querySelectorAll(".pc-consents input[type=checkbox]")].map(i => i.checked));
  check("consent", "parent: all four consent boxes start unticked", pd.length === 4 && pd.every(c => !c));
  await pc.page.click(".pc button[type=submit]"); await sleep(400);
  const pe = await pc.page.evaluate(() => [...document.querySelectorAll('.pc [aria-invalid="true"]')].map(e => e.name || e.id));
  check("consent", "parent: required answers + both required consents are enforced", ["automatedCalls", "voiceProcessing"].every(k => pe.includes(k)) && pe.includes("pc-mobile"), pe.join(","));
  await pc.page.click('input[name="familyUpdates"]'); await sleep(200);
  const medBlocked = await pc.page.evaluate(() => document.querySelector(".pc-types label.is-disabled input")?.disabled === true);
  check("consent", "medicine status can’t be shared without the medicine consent", medBlocked);
  await pc.page.close();

  const dr = await open("/data-deletion");
  await dr.page.click(".ff button[type=submit]"); await sleep(400);
  const de = await dr.page.evaluate(() => [...document.querySelectorAll('.ff [aria-invalid="true"]')].map(e => e.name || e.id));
  check("rights", "data request: type, name, contact and identity flagged together on first submit", ["type", "dr-name", "dr-mobile", "confirmIdentity"].every(k => de.includes(k)), [...new Set(de)].join(","));
  await dr.page.close();

  const adm = await fetch(BASE + "/api/admin/requests");
  check("security", "admin API is invisible without credentials", adm.status === 404 || adm.status === 401, String(adm.status));
}

/* lazy sections must keep their server HTML until they hydrate — a context change after load once blanked them on phones */
{
  const m = await open("/", { width: 390, height: 844, mobile: true });
  await sleep(2500);
  const kept = await m.page.evaluate(() => ({ demo: document.querySelectorAll(".demo__grid").length, top: Math.round(document.getElementById("demo").getBoundingClientRect().top), vh: innerHeight }));
  check("perf", "phones keep the demo’s server HTML until it hydrates (no blank section)", kept.demo === 1 && kept.top > kept.vh + 300, JSON.stringify(kept));
  await m.page.close();
}

/* "How it works" steps stay visible once shown — a re-render on scroll once wiped their reveal and hid them again */
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844, mobile: true }]) {
  const h = await open("/", vp);
  const { top, bottom } = await h.page.evaluate(() => { const r = document.getElementById("how").getBoundingClientRect(); return { top: scrollY + r.top, bottom: scrollY + r.bottom }; });
  for (let k = 0; k < 2; k++) {
    for (let y = top - 400; y < bottom; y += 140) { await h.page.evaluate(y => scrollTo(0, y), y); await sleep(45); }
    for (let y = bottom; y > top - 400; y -= 140) { await h.page.evaluate(y => scrollTo(0, y), y); await sleep(45); }
  }
  const mid = await h.page.evaluate(() => { const r = document.querySelector('.hstep[data-step="2"]').getBoundingClientRect(); return scrollY + r.top + r.height / 2 - innerHeight / 2; });
  await h.page.evaluate(y => scrollTo(0, y), mid);
  await sleep(1400);
  const st = await h.page.evaluate(() => [...document.querySelectorAll(".hstep")].map(el => +getComputedStyle(el).opacity));
  const nav = await h.page.evaluate(() => [...document.querySelectorAll(".brand")].map(b => b.textContent.trim()).concat(document.querySelector(".hero__copy .eyebrow").textContent.includes("துணை") ? "hero: துணை" : []));
  check("motion", `${vp.width}px: all four steps stay visible after scrolling up and down`, st.length === 4 && st.every(o => o === 1), st.join(","));
  if (vp.width === 1440) check("nav", "header, footer and hero say “Thunai” only (no Tamil name)", nav.length >= 2 && nav.every(t => t === "Thunai"), JSON.stringify(nav));
  await h.page.close();
}

/* family line illustrations between sections: decorative, drawn in once when scrolled to, inside the screen */
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844, mobile: true }]) {
  const h = await open("/", vp);
  const arts = await h.page.evaluate(() => [...document.querySelectorAll(".bridge")].map(b => ({ name: b.className.match(/bridge--(\w+)/)?.[1], hidden: b.getAttribute("aria-hidden") === "true" })));
  const drawn = [];
  for (const a of arts) {
    await h.page.evaluate(n => document.querySelector(`.bridge--${n}`).scrollIntoView({ block: "center" }), a.name);
    await sleep(3600);
    drawn.push(await h.page.evaluate(n => {
      const el = document.querySelector(`.bridge--${n}`), r = el.getBoundingClientRect();
      const off = Math.max(...[...el.querySelectorAll("path:not(.bridge__dot)")].map(p => parseFloat(getComputedStyle(p).strokeDashoffset)));
      return { n, ok: +getComputedStyle(el).opacity === 1 && off === 0 && r.left >= 0 && r.right <= document.documentElement.clientWidth };
    }, a.name));
  }
  check("art", `${vp.width}px: four family illustrations, hidden from screen readers`, arts.length === 4 && arts.every(a => a.hidden), arts.map(a => a.name).join(", "));
  check("art", `${vp.width}px: each illustration draws in fully when scrolled to`, drawn.length === 4 && drawn.every(d => d.ok), drawn.filter(d => !d.ok).map(d => d.n).join(", ") || "all drawn");
  await h.page.close();
}

section("Family dashboard preview");
for (const vp of [{ width: 1440, height: 1000 }, { width: 390, height: 844, mobile: true }]) {
  const h = await open("/", vp);
  await h.page.evaluate(() => document.querySelector(".dash").scrollIntoView({ block: "start", behavior: "instant" }));
  await sleep(600);
  const views = [];
  for (const id of ["calls", "medicines", "family", "overview"]) {
    if (vp.mobile) await h.page.tap(`#dash-tab-${id}`); else await h.page.click(`#dash-tab-${id}`);
    await sleep(250);
    views.push(await h.page.evaluate(id => {
      const shown = [...document.querySelectorAll('.dash [role="tabpanel"]')].filter(p => !p.hidden).map(p => p.id);
      const panel = document.getElementById(`dash-view-${id}`);
      return { id, ok: shown.length === 1 && shown[0] === panel.id && document.getElementById(`dash-tab-${id}`).getAttribute("aria-selected") === "true" && panel.getBoundingClientRect().height > 150 && panel.querySelectorAll(".dcard").length >= 3 };
    }, id));
  }
  check("dashboard", `${vp.width}px: Overview, Calls, Medicines and Family each open their own sample view`, views.every(v => v.ok), views.filter(v => !v.ok).map(v => v.id).join(", ") || "4 views");
  // the "Demo · sample data" label is never cut off: on the corner ribbon, the part inside the card is longer than the words
  const rib = await h.page.evaluate(() => {
    const r = document.querySelector(".dash__ribbon"), cs = getComputedStyle(r), dash = document.querySelector(".dash").getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(r);
    const saved = r.style.transform; r.style.transform = "none"; const text = range.getBoundingClientRect().width; r.style.transform = saved;
    if (cs.position === "static") { const b = r.getBoundingClientRect(); return { mode: "strip", ok: b.left >= dash.left && b.right <= dash.right && text < b.width - 16, text: Math.round(text) }; }
    const chord = 2 * Math.SQRT2 * parseFloat(cs.top);
    return { mode: "corner", ok: text + 16 < chord, text: Math.round(text), chord: Math.round(chord) };
  });
  check("dashboard", `${vp.width}px: the “Demo · sample data” label shows in full`, rib.ok, JSON.stringify(rib));
  if (!vp.mobile) {
    await h.page.focus("#dash-tab-overview");
    await h.page.keyboard.press("ArrowRight"); await h.page.keyboard.press("ArrowRight");
    const k1 = await h.page.evaluate(() => [document.activeElement.id, document.querySelector('.dash [role="tabpanel"]:not([hidden])').id]);
    await h.page.keyboard.press("End"); await h.page.keyboard.press("ArrowRight");
    const k2 = await h.page.evaluate(() => [document.activeElement.id, document.querySelector('.dash [role="tabpanel"]:not([hidden])').id]);
    check("dashboard", "dashboard tabs work with arrow keys, Home and End (focus follows)", k1.join() === "dash-tab-medicines,dash-view-medicines" && k2.join() === "dash-tab-overview,dash-view-overview", `${k1[0]} → ${k2[0]}`);
  }
  check("dashboard", `${vp.width}px: no errors while switching dashboard views`, h.errors.length === 0, h.errors.slice(0, 1).join(""));
  await h.page.close();
}

/* ───────────────────────── 7. responsive ───────────────────────── */
section("Responsive layouts");
for (const w of WIDTHS) {
  const mobile = w < 768;
  const { page } = await open("/", { width: w, height: mobile ? 844 : 900, mobile });
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const sel = ".gc__in, .medal, .p3d, .seg, .dash, .ff, .fx__in, .tx, .dctl, .lpv, .hero__cta, .nav__in, .note-line, .hstep__mini, .ea__panel, .faq__list, .pillar";
    const cut = [...document.querySelectorAll(sel)].filter(el => { const b = el.getBoundingClientRect(); return b.width && getComputedStyle(el).display !== "none" && (b.left < -1 || b.right > vw + 1); }).map(el => el.className.split(" ")[0]);
    const brand = document.querySelector(".nav .brand").getBoundingClientRect();
    const act = document.querySelector(".nav__act"); const burger = document.querySelector(".burger");
    const right = [act, burger].filter(el => getComputedStyle(el).display !== "none").map(el => el.getBoundingClientRect());
    const navOverlap = right.some(b => b.left < brand.right - 1);
    const small = [...document.querySelectorAll(".hero__cta .btn, .dctl__play, .dctl__icon, .seg__b, .ff__chip span, .burger, .dash__tab")].filter(el => getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height < 40).length;
    return { vw, scrollW: document.documentElement.scrollWidth, cut, navOverlap, small, h1: document.querySelector("h1").getBoundingClientRect().width > 0 };
  });
  check("responsive", `${w}px: no overflow, nothing cut off, nav fits`, r.scrollW <= r.vw && r.cut.length === 0 && !r.navOverlap && r.h1, `${r.cut.join(",") || "clean"}${r.navOverlap ? " · nav overlap" : ""}`);
  if (mobile) check("responsive", `${w}px: touch targets ≥ 40px`, r.small === 0, `${r.small} too small`);
  await page.close();
}
{
  const { page } = await open("/", { width: 390, height: 844, mobile: true, init: hookAudio });
  await page.$eval("#demo", el => el.scrollIntoView({ behavior: "instant" }));
  await page.waitForSelector(".dctl__play, .dctl--na", { timeout: 20000 });
  await sleep(1500);
  if (RECORDED.includes("ta")) {
    await page.tap(".dctl__play");
    await page.waitForFunction(() => window.__media.some(m => !m.paused && m.currentTime > 0), { timeout: 8000 }).catch(() => {});
    const on = await page.evaluate(() => window.__media.filter(m => !m.paused).length);
    await page.tap(".dctl__play"); await sleep(300);
    const off = await page.evaluate(() => window.__media.filter(m => !m.paused).length);
    check("touch", "demo audio plays and pauses by tap on a phone", on === 1 && off === 0);
  } else {
    const r = await page.evaluate(() => ({ na: !!document.querySelector(".dctl--na"), play: !!document.querySelector(".dctl__play") }));
    check("touch", "phone: “Audio unavailable” instead of a Play button until the audio is made", r.na && !r.play);
  }
  await page.close();
}

/* ───────────────────────── 8. reduced motion ───────────────────────── */
section("Reduced motion");
{
  const { page } = await open("/", { reducedMotion: true });
  const a = await page.evaluate(() => ({
    float: getComputedStyle(document.querySelector(".p3d__float")).animationName,
    wave: getComputedStyle(document.querySelector(".wv i")).animationName,
    medal: getComputedStyle(document.querySelector(".medal__float")).animationName,
    heroVisible: getComputedStyle(document.querySelector(".hero__h1")).opacity,
    lang: document.querySelector(".lpv__b.is-on")?.getAttribute("lang"),
    // the line drawings are complete straight away, with no stroke animation
    art: [...document.querySelectorAll(".bridge path:not(.bridge__dot)")].every(p => getComputedStyle(p).strokeDashoffset === "0px"),
  }));
  await sleep(8000);
  const langLater = await page.$eval(".lpv__b.is-on", e => e.getAttribute("lang"));
  check("motion", "floating, waveform and medallion animations stop", a.float === "none" && a.wave === "none" && a.medal === "none", `${a.float}/${a.wave}/${a.medal}`);
  check("motion", "hero content is fully visible without animating in", a.heroVisible === "1");
  check("motion", "language preview stops auto-rotating", a.lang === langLater, `${a.lang} → ${langLater}`);
  check("motion", "family illustrations are fully drawn without the stroke animation", a.art);
  await page.$eval("#demo", el => el.scrollIntoView({ behavior: "instant" }));
  await page.waitForSelector(".dctl__play, .dctl--na", { timeout: 20000 });
  await page.click('[aria-label="Demo language"] [lang="bn"]'); await sleep(600);
  const rm = await page.evaluate(() => ({ rows: document.querySelectorAll(".tx__row").length, first: document.querySelector(".tx__row .tx__text")?.textContent ?? "", op: getComputedStyle(document.querySelector(".tx")).opacity }));
  check("motion", "the demo still works with reduced motion (language switch, whole call shown)", rm.rows === 4 && /[\u0980-\u09FF]/.test(rm.first) && rm.op === "1", rm.first.slice(0, 24));
  await page.close();
}

await browser.close();
const failed = results.filter(r => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed${failed.length ? ` — ${failed.length} failed` : ""}.`);
process.exit(failed.length ? 1 : 0);
