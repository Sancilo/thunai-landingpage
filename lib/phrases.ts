/**
 * Conversational sample phrases for the hero language console.
 *
 * Three moments from a real daily check-in — a greeting, medicines, last
 * night's sleep — in each of Thunai's six languages. Spoken, respectful
 * forms (இருக்கீங்க, ಹೇಗಿದ್ದೀರಾ, आप कैसी हैं) rather than textbook register.
 * Romanisation is pronunciation-friendly rather than strict ISO 15919.
 *
 * Before launch, have a native speaker of each language sign these off.
 */

export type LangCode = "ta" | "ml" | "en" | "te" | "hi" | "kn";

export type Line = {
  /** native script */
  n: string;
  /** romanisation (empty for English) */
  r: string;
  /** English gloss, or for English a short descriptor */
  g: string;
};

export const LANGS: Record<LangCode, { name: string; english: string; lines: Line[] }> = {
  ta: {
    name: "தமிழ்", english: "Tamil",
    lines: [
      { n: "வணக்கம் அம்மா, எப்படி இருக்கீங்க?",  r: "Vanakkam amma, eppadi irukkeenga?",     g: "Hello Amma, how are you?" },
      { n: "மாத்திரை சாப்பிட்டீங்களா அம்மா?",     r: "Maathirai saappitteengala, amma?",      g: "Did you take your tablets, Amma?" },
      { n: "நேத்து ராத்திரி நல்லா தூங்கினீங்களா?", r: "Nethu raathiri nalla thoongineengala?", g: "Did you sleep well last night?" },
    ],
  },
  ml: {
    name: "മലയാളം", english: "Malayalam",
    lines: [
      { n: "നമസ്കാരം അമ്മേ, സുഖമാണോ?",     r: "Namaskaaram amme, sukhamaano?",     g: "Hello Amma, are you keeping well?" },
      { n: "മരുന്ന് കഴിച്ചോ അമ്മേ?",         r: "Marunnu kazhicho, amme?",           g: "Did you take your medicine, Amma?" },
      { n: "ഇന്നലെ രാത്രി നന്നായി ഉറങ്ങിയോ?", r: "Innale raathri nannaayi urangiyo?", g: "Did you sleep well last night?" },
    ],
  },
  en: {
    name: "English", english: "English",
    lines: [
      { n: "Hello Mom, how are you today?",   r: "", g: "The same warmth, in English." },
      { n: "Did you take your tablets, Mom?", r: "", g: "Patient, and never in a hurry." },
      { n: "Did you sleep well last night?",  r: "", g: "And it remembers what she said." },
    ],
  },
  te: {
    name: "తెలుగు", english: "Telugu",
    lines: [
      { n: "నమస్కారం అమ్మా, ఎలా ఉన్నారు?", r: "Namaskaaram amma, ela unnaaru?",   g: "Hello Amma, how are you?" },
      { n: "మందులు వేసుకున్నారా అమ్మా?",    r: "Mandulu vesukunnaara, amma?",       g: "Did you take your medicines, Amma?" },
      { n: "నిన్న రాత్రి బాగా నిద్రపోయారా?", r: "Ninna raathri baaga nidrapoyaara?", g: "Did you sleep well last night?" },
    ],
  },
  hi: {
    name: "हिन्दी", english: "Hindi",
    lines: [
      { n: "नमस्ते माँ, आप कैसी हैं?", r: "Namaste Maa, aap kaisi hain?", g: "Hello Maa, how are you?" },
      { n: "माँ, आपने दवाई ली?",        r: "Maa, aapne davaai li?",        g: "Maa, did you take your medicine?" },
      { n: "कल रात अच्छी नींद आई?",     r: "Kal raat achchhi neend aayi?", g: "Did you sleep well last night?" },
    ],
  },
  kn: {
    name: "ಕನ್ನಡ", english: "Kannada",
    lines: [
      { n: "ನಮಸ್ಕಾರ ಅಮ್ಮ, ಹೇಗಿದ್ದೀರಾ?",        r: "Namaskaara amma, hegiddeera?",           g: "Hello Amma, how are you?" },
      { n: "ಅಮ್ಮ, ಮಾತ್ರೆ ತೆಗೆದುಕೊಂಡಿದ್ದೀರಾ?",   r: "Amma, maatre tegedukondiddeera?",        g: "Amma, have you taken your tablets?" },
      { n: "ನಿನ್ನೆ ರಾತ್ರಿ ಚೆನ್ನಾಗಿ ನಿದ್ದೆ ಬಂತಾ?", r: "Ninne raathri chennaagi nidde banthaa?", g: "Did you sleep well last night?" },
    ],
  },
};

/** Rotation order — as listed in the brand brief. */
export const ORDER: LangCode[] = ["ta", "ml", "en", "te", "hi", "kn"];
export const ROUNDS = 3;

export const glossText = (code: LangCode, g: string) => (code === "en" ? g : `“${g}”`);
