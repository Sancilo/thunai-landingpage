/**
 * THUNAI voice demo — a short scripted check-in with Amma, in seven languages.
 *
 * Four turns: Thunai greets Amma, asks about the tablet her doctor prescribed,
 * Amma answers, and Thunai acknowledges. The audio for each language is made
 * offline with Mithi v1 Flash (scripts/generate-demo-audio.mjs) from exactly
 * these lines, so the transcript on screen always matches what is heard.
 *
 * Wording: everyday spoken language, the way a polite young woman talks to an
 * elder at home — contractions and all (சாப்டீங்களா, ఒంట్లో, तबीयत, ওষুধটা), with the
 * English words people really use (doctor, tablet, call, OK). Those English words
 * are written in the language's own script (டாக்டர், डॉक्टर, ಟ್ಯಾಬ್ಲೆಟ್), as the
 * model's own samples are: it then says them the Indian way, instead of switching
 * to an American English pronouncer mid-sentence. Have a native speaker sign off
 * the wording and the audio before launch: this is colloquial, not tested slang.
 *
 * Medical safety, built into the script: Thunai only refers to the tablet the
 * doctor already prescribed, and never suggests medicines, doses or treatment.
 */
import type { LangCode } from "./phrases";

export type DemoLang = LangCode | "bn";
export type Speaker = "thunai" | "amma";

export type DemoLanguage = {
  code: DemoLang;
  /** language name in its own script */
  name: string;
  /** English name */
  english: string;
  /** how Amma is labelled in this language */
  amma: string;
  /** Amma's avatar initial */
  initial: string;
};

export const DEMO_LANGS: DemoLanguage[] = [
  { code: "ta", name: "தமிழ்",   english: "Tamil",     amma: "அம்மா", initial: "அ" },
  { code: "te", name: "తెలుగు",  english: "Telugu",    amma: "అమ్మ",  initial: "అ" },
  { code: "kn", name: "ಕನ್ನಡ",   english: "Kannada",   amma: "ಅಮ್ಮ",  initial: "ಅ" },
  { code: "ml", name: "മലയാളം", english: "Malayalam", amma: "അമ്മ",  initial: "അ" },
  { code: "hi", name: "हिन्दी",   english: "Hindi",     amma: "माँ",   initial: "मा" },
  { code: "bn", name: "বাংলা",   english: "Bengali",   amma: "মা",    initial: "মা" },
  { code: "en", name: "English", english: "English",   amma: "Amma",  initial: "A" },
];

/** who speaks each of the four turns */
export const SPEAKERS: readonly Speaker[] = ["thunai", "thunai", "amma", "thunai"];

/** how each turn is said (the voice model is told this): a bright hello, a gentle question,
 *  Amma's calm answer, a happy goodbye */
export type Mood = "happy" | "caring" | "calm";
export const MOODS: readonly Mood[] = ["happy", "caring", "calm", "happy"];

/** greet · ask about the tablet · Amma's answer · Thunai acknowledges */
const SCRIPT: Record<DemoLang, readonly [string, string, string, string]> = {
  ta: [
    "வணக்கம் அம்மா! எப்படி இருக்கீங்க? இன்னைக்கு உடம்பு எல்லாம் ஓகேவா?",
    "அம்மா, டாக்டர் சொன்ன டேப்லெட்ட சாப்டீங்களா?",
    "ஆமாம்மா, சாப்டேன்.",
    "ரொம்ப சந்தோஷம் அம்மா! உடம்ப பாத்துக்கோங்க. சாயங்காலம் மறுபடியும் கால் பண்றேன்.",
  ],
  te: [
    "నమస్కారం అమ్మా! బాగున్నారా? ఈ రోజు ఒంట్లో ఎలా ఉందండీ?",
    "అమ్మా, డాక్టర్ గారు చెప్పిన టాబ్లెట్ వేసుకున్నారా?",
    "ఆ, వేసుకున్నానమ్మా.",
    "చాలా మంచిది అమ్మా! జాగ్రత్తగా ఉండండి. సాయంత్రం మళ్ళీ కాల్ చేస్తాను.",
  ],
  kn: [
    "ನಮಸ್ಕಾರ ಅಮ್ಮ! ಹೇಗಿದ್ದೀರಾ? ಇವತ್ತು ಆರೋಗ್ಯ ಎಲ್ಲಾ ಓಕೆನಾ?",
    "ಅಮ್ಮ, ಡಾಕ್ಟರ್ ಹೇಳಿದ ಟ್ಯಾಬ್ಲೆಟ್ ತಗೊಂಡ್ರಾ?",
    "ಹೂಂ ಕಣಮ್ಮ, ತಗೊಂಡೆ.",
    "ತುಂಬಾ ಒಳ್ಳೇದು ಅಮ್ಮ! ಹುಷಾರಾಗಿರಿ. ಸಂಜೆ ಮತ್ತೆ ಕಾಲ್ ಮಾಡ್ತೀನಿ.",
  ],
  ml: [
    "നമസ്കാരം അമ്മേ! സുഖമാണോ? ഇന്ന് ഹെൽത്ത് ഒക്കെ എങ്ങനെയുണ്ട്?",
    "അമ്മേ, ഡോക്ടർ പറഞ്ഞ ഗുളിക കഴിച്ചോ?",
    "ആ മോളേ, കഴിച്ചു.",
    "നല്ല കാര്യം അമ്മേ! ശ്രദ്ധിക്കണേ ട്ടോ. വൈകുന്നേരം ഞാൻ വീണ്ടും വിളിക്കാം.",
  ],
  hi: [
    "नमस्ते माँ! कैसी हैं आप? आज तबीयत सब ठीक है ना?",
    "माँ, डॉक्टर ने जो दवाई बताई थी, वो ले ली?",
    "हाँ बेटा, ले ली।",
    "बहुत अच्छा माँ! अपना ख़याल रखिए। शाम को मैं फिर से कॉल करूँगी।",
  ],
  bn: [
    "নমস্কার মা! কেমন আছেন? আজ শরীর ঠিক আছে তো?",
    "মা, ডাক্তার যে ওষুধটা দিয়েছেন, সেটা খেয়েছেন?",
    "হ্যাঁ মা, খেয়ে নিয়েছি।",
    "খুব ভালো মা! নিজের খেয়াল রাখবেন। সন্ধ্যেবেলা আবার ফোন করব।",
  ],
  en: [
    "Hello Amma! How are you? Feeling okay today?",
    "Amma, did you take the tablet the doctor gave you?",
    "Yes dear, I took it.",
    "That's wonderful, Amma. Take care, and I'll call you again this evening.",
  ],
};

export type DemoLine = {
  id: string;
  speaker: Speaker;
  text: string;
  /** English subtitle (empty when the demo language is English) */
  gloss: string;
};

export function demoLines(lang: DemoLang): DemoLine[] {
  return SCRIPT[lang].map((text, i) => ({
    id: `${lang}-${i}`,
    speaker: SPEAKERS[i],
    text,
    gloss: lang === "en" ? "" : SCRIPT.en[i],
  }));
}

/** All the text of one language's call, in order — what its audio file is generated from. */
export const callText = (lang: DemoLang) => SCRIPT[lang].join("\n");

/** What the family would see after this call (sample). */
export const FAMILY_UPDATE: { tone: "ok" | "info"; text: string }[] = [
  { tone: "ok", text: "Morning tablet — taken, as Amma reported" },
  { tone: "info", text: "Next check-in this evening" },
  { tone: "ok", text: "No requests today" },
];
