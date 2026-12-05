import "server-only";

/**
 * Server-side Supabase access over PostgREST — no SDK, nothing sent to the browser.
 *
 *  - Public form endpoints use the anon / publishable key. Row-level security
 *    lets that key INSERT only; it can never read, change or delete rows.
 *  - Admin operations (data requests, export, erasure, retention) use the
 *    service key, are reachable only through token-protected /api/admin/*
 *    routes, and are disabled entirely unless both secrets are configured.
 */
import type { EarlyAccess } from "./early-access";

const env = (...names: string[]) => names.map(n => process.env[n]).find(Boolean);
const url = () => env("SUPABASE_URL")?.replace(/\/+$/, "");
// server-only names on purpose: these never reach the browser bundle
const key = () => env("SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY");
const serviceKey = () => env("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY");

export const storageConfigured = () => Boolean(url() && key());
export const adminStorageConfigured = () => Boolean(url() && serviceKey());

function headers(k: string, prefer: string) {
  return {
    "Content-Type": "application/json",
    apikey: k,
    // legacy keys are JWTs and also go in Authorization; new publishable/secret keys don't
    ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}),
    Prefer: prefer,
  };
}

async function call(k: string, method: string, path: string, body?: unknown, prefer = "return=minimal") {
  const res = await fetch(`${url()}/rest/v1/${path}`, {
    method,
    headers: headers(k, prefer),
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    // keep only the error code and message: PostgREST's `details` can echo the rejected row (names, numbers)
    const body = (await res.json().catch(() => null)) as { code?: string; message?: string } | null;
    const detail = [body?.code, body?.message?.slice(0, 200)].filter(Boolean).join(" ");
    throw new Error(`Supabase ${method} ${path.split("?")[0]} failed (${res.status})${detail ? `: ${detail}` : ""}`);
  }
  return res.status === 204 || prefer === "return=minimal" ? null : res.json();
}

/** Public insert with the restricted key. */
export const insertRow = (table: string, row: Record<string, unknown>) => call(key()!, "POST", table, row);

export function insertEarlyAccess(row: EarlyAccess & { id: string; consentVersion: string; consentHashes: Record<string, string> }) {
  return insertRow("early_access", {
    id: row.id,
    full_name: row.fullName,
    mobile: row.mobile,
    parent_city: row.parentCity,
    email: row.email,
    preferred_language: row.preferredLanguage,
    features: row.features,
    monthly_budget: row.monthlyBudget,
    consent: row.contactConsent, // original column = contact consent
    privacy_ack: row.privacyAck,
    contact_consent: row.contactConsent,
    marketing_consent: row.marketingConsent,
    consent_version: row.consentVersion,
    consent_hashes: row.consentHashes,
    consented_at: new Date().toISOString(),
    source: "website",
  });
}

/* ───────────── admin (service key) — only for /api/admin/* ───────────── */
const enc = (v: string) => encodeURIComponent(v);
export const eq = (col: string, v: string) => `${col}=eq.${enc(v)}`;

export const adminSelect = (table: string, query: string) =>
  call(serviceKey()!, "GET", `${table}?${query}`, undefined, "return=representation") as Promise<Record<string, unknown>[]>;
export const adminDelete = (table: string, query: string) =>
  call(serviceKey()!, "DELETE", `${table}?${query}`, undefined, "return=representation") as Promise<Record<string, unknown>[]>;
export const adminPatch = (table: string, query: string, body: Record<string, unknown>) =>
  call(serviceKey()!, "PATCH", `${table}?${query}`, body, "return=representation") as Promise<Record<string, unknown>[]>;
export const adminInsert = (table: string, row: Record<string, unknown>) => call(serviceKey()!, "POST", table, row);
