/**
 * Retention is configuration, not a guess. Periods are set by the company and
 * counsel through environment variables (in days). Until a period is set, the
 * retention purge refuses to run and the policy shows a placeholder.
 */
export type RetentionKey = "earlyAccess" | "parentConsent" | "dataRequests" | "cookieConsentLog";

const ENV: Record<RetentionKey, string | undefined> = {
  earlyAccess: process.env.RETENTION_EARLY_ACCESS_DAYS,
  parentConsent: process.env.RETENTION_PARENT_CONSENT_DAYS,
  dataRequests: process.env.RETENTION_DATA_REQUESTS_DAYS,
  cookieConsentLog: process.env.RETENTION_COOKIE_CONSENT_LOG_DAYS,
};

export function retentionDays(k: RetentionKey): number | null {
  const n = Number(ENV[k]);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Shown on the Privacy Policy — public values (NEXT_PUBLIC_*) mirror the server config. */
export const PUBLIC_RETENTION: Record<RetentionKey, string | null> = {
  earlyAccess: process.env.NEXT_PUBLIC_RETENTION_EARLY_ACCESS ?? null,
  parentConsent: process.env.NEXT_PUBLIC_RETENTION_PARENT_CONSENT ?? null,
  dataRequests: process.env.NEXT_PUBLIC_RETENTION_DATA_REQUESTS ?? null,
  cookieConsentLog: process.env.NEXT_PUBLIC_RETENTION_COOKIE_CONSENT_LOG ?? null,
};
