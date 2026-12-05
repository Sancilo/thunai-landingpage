import "server-only";
import { clientIp, rateLimit } from "./rate-limit";

export const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

type GuardOptions = { key: string; limit: number; windowMs: number; maxBody?: number; minFillMs?: number };

/**
 * Shared protection for public form endpoints: same-origin only, rate limit,
 * body-size cap, JSON parsing, and two spam traps (hidden honeypot field and
 * an impossibly fast submission). Returns either the parsed body or a Response.
 */
export async function guard(request: Request, o: GuardOptions): Promise<{ body: Record<string, unknown> } | { response: Response }> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return { response: json({ error: "forbidden" }, 403) }; }
    catch { return { response: json({ error: "forbidden" }, 403) }; }
  }
  const limited = rateLimit(`${o.key}:${clientIp(request)}`, o.limit, o.windowMs);
  if (!limited.ok) return { response: json({ error: "rate_limited" }, 429, { "Retry-After": String(limited.retryAfter) }) };

  const raw = await request.text();
  if (raw.length > (o.maxBody ?? 8 * 1024)) return { response: json({ error: "too_large" }, 413) };
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return { response: json({ error: "bad_request" }, 400) }; }
  if (!body || typeof body !== "object" || Array.isArray(body)) return { response: json({ error: "bad_request" }, 400) };

  const b = body as Record<string, unknown>;
  if (o.minFillMs !== undefined && (b.company || (typeof b.elapsedMs === "number" && b.elapsedMs < o.minFillMs))) {
    return { response: json({ ok: true, reference: null }, 201) }; // bots: quiet "ok", nothing stored
  }
  return { body: b };
}

/** Human-friendly, unguessable reference, e.g. THN-PC-7KQ2-M9XA. */
export function reference(prefix: string) {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const s = [...bytes].map(b => alphabet[b % alphabet.length]).join("");
  return `THN-${prefix}-${s.slice(0, 4)}-${s.slice(4)}`;
}
