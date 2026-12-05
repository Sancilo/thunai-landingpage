/**
 * Versions of every legal document and consent text. Each consent record
 * stores the version (and a hash of the exact wording) it was given under.
 * Bump a version whenever its wording changes — the cookie banner re-asks
 * automatically when COOKIE_CONSENT changes.
 * "draft" marks text that has not yet been reviewed by counsel.
 */
export const VERSIONS = {
  privacyPolicy: "2026-12-05.draft-1",
  terms: "2026-12-05.draft-1",
  cookiePolicy: "2026-12-05.draft-1",
  parentConsent: "2026-12-05.draft-1",
  earlyAccessConsent: "2026-12-05.draft-1",
  cookieConsent: "2026-12-05.draft-1",
} as const;

export const EFFECTIVE_DATE = "5 December 2026 (draft — not yet in effect)";
