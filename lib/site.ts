/** Site-wide settings. Set the NEXT_PUBLIC_* values in your hosting environment. */
const url = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const SITE = {
  name: "Thunai",
  url,
  locale: "en_IN",
  title: "Thunai — Care calls & medicine reminders for your parents",
  description:
    "Thunai is a warm voice calling assistant for elderly parents in India — daily check-ins and gentle medicine reminders in Tamil, Malayalam, Telugu, Hindi, Kannada or English.",
  keywords: [
    "elderly care India",
    "parents care service",
    "medicine reminder for parents",
    "voice calling assistant",
    "native language elderly support",
    "family care technology",
  ],
  /** Shown on the privacy and terms pages. Fill these in before launch. */
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME ?? "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  updated: "5 December 2026",
} as const;

/**
 * Search engines may index the site only on the real domain. Set
 * NEXT_PUBLIC_INDEXABLE=true to force indexing (e.g. to audit SEO on staging).
 */
export const isProductionSite =
  process.env.NEXT_PUBLIC_INDEXABLE === "true" || !/localhost|127\.0\.0\.1/.test(SITE.url);
