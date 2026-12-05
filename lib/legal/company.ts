/**
 * Company & legal details. NOTHING here is invented: every value comes from
 * an environment variable, and anything not yet provided renders as a clearly
 * marked placeholder on the legal pages. See COMPLIANCE_REVIEW.md.
 *
 * By company decision (Dec 2026) the site names the product (Thunai), its parent
 * company, and the support email and phone — no company registration number (CIN)
 * and no postal addresses. Counsel to confirm that's enough (COMPLIANCE_REVIEW.md §8).
 */
export type CompanyField =
  | "legalName" | "supportEmail" | "supportPhone"
  | "grievanceName" | "grievanceDesignation" | "grievanceEmail"
  | "jurisdictionCity" | "hostingProvider" | "databaseProvider" | "dataLocation"
  | "telephonyProvider" | "speechProvider" | "analyticsProvider";

const ENV: Record<CompanyField, string | undefined> = {
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME,
  supportEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE,
  grievanceName: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME,
  grievanceDesignation: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_DESIGNATION,
  grievanceEmail: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_EMAIL,
  jurisdictionCity: process.env.NEXT_PUBLIC_JURISDICTION_CITY,
  hostingProvider: process.env.NEXT_PUBLIC_HOSTING_PROVIDER,
  databaseProvider: process.env.NEXT_PUBLIC_DATABASE_PROVIDER,
  dataLocation: process.env.NEXT_PUBLIC_DATA_LOCATION,
  telephonyProvider: process.env.NEXT_PUBLIC_TELEPHONY_PROVIDER,
  speechProvider: process.env.NEXT_PUBLIC_SPEECH_PROVIDER,
  analyticsProvider: process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER,
};

export const PLACEHOLDER: Record<CompanyField, string> = {
  legalName: "PARENT COMPANY NAME",
  supportEmail: "SUPPORT EMAIL",
  supportPhone: "SUPPORT PHONE NUMBER",
  grievanceName: "GRIEVANCE OFFICER NAME",
  grievanceDesignation: "GRIEVANCE OFFICER DESIGNATION",
  grievanceEmail: "GRIEVANCE OFFICER EMAIL",
  jurisdictionCity: "CITY OF JURISDICTION",
  hostingProvider: "WEBSITE HOSTING PROVIDER",
  databaseProvider: "DATABASE PROVIDER",
  dataLocation: "DATA STORAGE LOCATION / REGION",
  telephonyProvider: "TELEPHONY PROVIDER (FOR CALLS)",
  speechProvider: "SPEECH-TO-TEXT / VOICE PROVIDER",
  analyticsProvider: "ANALYTICS PROVIDER (IF ENABLED)",
};

export const company = (k: CompanyField): string | null => (ENV[k]?.trim() ? ENV[k]!.trim() : null);

/** Fields a lawyer must see filled before any public launch. */
export const REQUIRED_BEFORE_LAUNCH: CompanyField[] = [
  "legalName", "supportEmail", "supportPhone",
  "grievanceName", "grievanceDesignation", "grievanceEmail", "jurisdictionCity",
];
export const missingCompanyFields = () => REQUIRED_BEFORE_LAUNCH.filter(k => !company(k));

/** Until counsel signs off, every legal page shows a review banner and inline review notes. */
export const legalReviewComplete = process.env.NEXT_PUBLIC_LEGAL_REVIEW_COMPLETE === "true";
