/** Form options — no validation library here, so the page can load them instantly. */

export const LANGUAGE_OPTIONS = [
  { value: "ta", native: "தமிழ்", english: "Tamil" },
  { value: "ml", native: "മലയാളം", english: "Malayalam" },
  { value: "en", native: "English", english: "English" },
  { value: "te", native: "తెలుగు", english: "Telugu" },
  { value: "hi", native: "हिन्दी", english: "Hindi" },
  { value: "kn", native: "ಕನ್ನಡ", english: "Kannada" },
] as const;

export const FEATURE_OPTIONS = [
  { value: "voice-calls", label: "Native-language calls" },
  { value: "medicine-reminders", label: "Medicine reminders" },
  { value: "wellbeing", label: "Well-being check-ins" },
  { value: "meals", label: "Meal check-ins" },
  { value: "requests", label: "Parent requests" },
  { value: "missed-calls", label: "Missed-call alerts" },
  { value: "family-updates", label: "Family updates" },
  { value: "refills", label: "Refill reminders" },
] as const;

export const BUDGET_OPTIONS = [
  { value: "under-500", label: "Under ₹500" },
  { value: "500-1000", label: "₹500–₹1,000" },
  { value: "1000-2000", label: "₹1,000–₹2,000" },
  { value: "2000-plus", label: "Above ₹2,000" },
  { value: "not-sure", label: "Not sure yet" },
] as const;
