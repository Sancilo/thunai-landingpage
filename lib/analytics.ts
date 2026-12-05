import { analyticsConsented } from "@/lib/consent/cookies";

/**
 * Privacy-conscious analytics.
 *
 * - Sends to Plausible only when configured AND the visitor has opted in to
 *   analytics in the cookie banner (re-checked on every event, so withdrawing
 *   consent stops sending immediately).
 * - Honours Do Not Track and Global Privacy Control.
 * - Only allow-listed property keys with short slug values can ever be sent,
 *   so names, phone numbers, form answers and anything about health or
 *   medicine cannot leak into analytics — even by mistake.
 * - Traffic sources (referrer, UTM) and device categories come from the
 *   provider's standard page view; nothing extra is collected for them.
 */

export type AnalyticsEvent =
  | "CTA Click"
  | "Language Select"
  | "Demo Play"
  | "Demo Complete"
  | "Form Start"
  | "Registration Success"
  | "Registration Not Saved";

type PropKey = "cta" | "location" | "lang" | "context" | "reason";
type Props = Partial<Record<PropKey, string>>;

const ALLOWED_KEYS: ReadonlySet<string> = new Set<PropKey>(["cta", "location", "lang", "context", "reason"]);
const SAFE_VALUE = /^[a-z0-9_-]{1,32}$/;

declare global {
  interface Window {
    plausible?: ((event: string, options?: { props?: Record<string, string> }) => void) & { q?: unknown[] };
    /** local, in-memory log of events (never sent anywhere) — used by QA */
    __thunaiEvents?: { name: AnalyticsEvent; props: Record<string, string>; t: number }[];
  }
}

export { analyticsConsented } from "@/lib/consent/cookies";

export function sanitize(props: Props = {}): Record<string, string> {
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(props)) {
    if (ALLOWED_KEYS.has(key) && typeof value === "string" && SAFE_VALUE.test(value)) clean[key] = value;
  }
  return clean;
}

export function track(name: AnalyticsEvent, props: Props = {}): void {
  if (typeof window === "undefined") return;
  const clean = sanitize(props);
  (window.__thunaiEvents ??= []).push({ name, props: clean, t: Date.now() });
  if (!analyticsConsented()) return;
  window.plausible?.(name, { props: clean });
}
