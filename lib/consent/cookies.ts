/**
 * Cookie consent, stored in one first-party, essential cookie.
 * Optional categories default to OFF and nothing optional runs until the
 * visitor opts in. Changing VERSIONS.cookieConsent re-asks everyone.
 */
import { VERSIONS } from "@/lib/legal/versions";

export const CONSENT_COOKIE = "thunai_consent";
export const CONSENT_MAX_AGE_DAYS = 180; // then we ask again

export type CookieCategory = "essential" | "analytics" | "functional" | "advertising";
export type CookieChoices = { analytics: boolean; functional: boolean; advertising: boolean };
export type StoredConsent = CookieChoices & { v: string; id: string; t: number };

/** Categories this website does not use at all — they can never be switched on. */
export const UNUSED: Record<"functional" | "advertising", true> = { functional: true, advertising: true };

export function readConsent(): StoredConsent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find(c => c.startsWith(`${CONSENT_COOKIE}=`))?.slice(CONSENT_COOKIE.length + 1);
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw)) as StoredConsent;
    if (c.v !== VERSIONS.cookieConsent || typeof c.analytics !== "boolean" || typeof c.id !== "string") return null;
    return { ...c, functional: false, advertising: false };
  } catch {
    return null;
  }
}

export function writeConsent(choices: Pick<CookieChoices, "analytics">): StoredConsent {
  const c: StoredConsent = {
    v: VERSIONS.cookieConsent,
    id: crypto.randomUUID(),
    t: Date.now(),
    analytics: !!choices.analytics,
    functional: false,
    advertising: false,
  };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
  return c;
}

/** Global Privacy Control / Do Not Track — honoured as an opt-out of analytics. */
export function browserOptOut(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
}

export const analyticsConsented = () => readConsent()?.analytics === true && !browserOptOut();
