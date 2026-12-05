/**
 * The exact consent wording shown to people. Records store a SHA-256 of the
 * text alongside its version, so we can always prove what was agreed to.
 * Every consent is separate — nothing is bundled — and every box starts unticked.
 */
export const EARLY_ACCESS_CONSENT = {
  privacyAck: "I am 18 or older, and I have read the Privacy Policy and understand how my details will be used.",
  contactConsent: "Contact me about Thunai early access by phone call, SMS, WhatsApp or email.",
  marketingConsent: "Also send me occasional product news and offers. This is optional — you can join early access without it.",
} as const;

export const PARENT_CONSENT = {
  automatedCalls: "I agree to receive automated phone calls from Thunai at the times I choose. I understand the voice on these calls is a computer (an AI assistant), not a person.",
  voiceProcessing: "I agree that Thunai may process what I say on these calls — including turning my speech into text — to hold the conversation and prepare summaries.",
  medicineReminders: "I agree that Thunai may remind me about medicines using a schedule set by my family or caregiver. I understand Thunai is not a doctor and does not give medical advice.",
  familyUpdates: "I agree that Thunai may share the updates I have selected with the family member(s) I have named.",
} as const;

export type ConsentKey = keyof typeof EARLY_ACCESS_CONSENT | keyof typeof PARENT_CONSENT;
