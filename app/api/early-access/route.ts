import { earlyAccessSchema, fieldErrors } from "@/lib/early-access";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { EARLY_ACCESS_CONSENT } from "@/lib/legal/consent-texts";
import { textHash } from "@/lib/legal/hash";
import { VERSIONS } from "@/lib/legal/versions";
import { insertEarlyAccess, storageConfigured } from "@/lib/supabase";

const MAX_BODY = 8 * 1024;      // a registration is well under 1 KB
const MIN_FILL_MS = 1500;       // no person completes the form faster than this
const LIMIT = 5;                // submissions per IP …
const WINDOW_MS = 10 * 60_000;  // … per 10 minutes

const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/**
 * POST /api/early-access
 *  201 saved · 422 invalid fields · 429 too many attempts · 503 storage not configured
 *  502 storage error · 403 cross-site request · 413 too large · 400 malformed
 * Nothing is ever reported as saved unless the database confirmed it (bots excepted).
 */
export async function POST(request: Request) {
  // only accept submissions from this site's own pages
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return json({ error: "forbidden" }, 403); }
    catch { return json({ error: "forbidden" }, 403); }
  }

  const limited = rateLimit(`ea:${clientIp(request)}`, LIMIT, WINDOW_MS);
  if (!limited.ok) return json({ error: "rate_limited" }, 429, { "Retry-After": String(limited.retryAfter) });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "too_large" }, 413);

  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json({ error: "bad_request" }, 400); }
  if (!body || typeof body !== "object") return json({ error: "bad_request" }, 400);

  // spam traps — a hidden field people never fill, and an impossibly fast submission.
  // Bots get a quiet "ok"; nothing is stored.
  const { company, elapsedMs } = body as { company?: unknown; elapsedMs?: unknown };
  if (company || (typeof elapsedMs === "number" && elapsedMs < MIN_FILL_MS)) return json({ ok: true }, 201);

  const parsed = earlyAccessSchema.safeParse(body);
  if (!parsed.success) return json({ error: "invalid", fieldErrors: fieldErrors(parsed.error) }, 422);

  if (!storageConfigured()) return json({ error: "not_configured" }, 503);

  try {
    const d = parsed.data;
    // record which exact wording was agreed to (version + hash), and only the consents actually given
    const consentHashes: Record<string, string> = {
      privacyAck: textHash(EARLY_ACCESS_CONSENT.privacyAck),
      contactConsent: textHash(EARLY_ACCESS_CONSENT.contactConsent),
      ...(d.marketingConsent ? { marketingConsent: textHash(EARLY_ACCESS_CONSENT.marketingConsent) } : {}),
    };
    await insertEarlyAccess({ ...d, id: crypto.randomUUID(), consentVersion: VERSIONS.earlyAccessConsent, consentHashes });
  } catch (err) {
    console.error("[early-access] storage error:", err instanceof Error ? err.message : err);
    return json({ error: "storage_failed" }, 502);
  }
  return json({ ok: true }, 201);
}
