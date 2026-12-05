import "server-only";

/**
 * Small fixed-window rate limiter, kept in memory per server instance.
 * Good protection for a single server or a low-traffic serverless site; for
 * multi-region scale, back it with a shared store (e.g. Upstash Redis) or the
 * hosting provider's firewall rules — see DEPLOYMENT.md.
 */
type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();
let lastSweep = 0;

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  // forget expired entries (keys contain IP addresses) at least once a minute, so none outlive their window by long
  if (now - lastSweep > 60_000 || buckets.size > 10_000) {
    lastSweep = now;
    for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.count += 1;
  return b.count > limit ? { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) } : { ok: true, retryAfter: 0 };
}

/** Best-effort client IP from the platform's proxy headers. */
export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown").trim();
}
