import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { json } from "./api-guard";
import { clientIp, rateLimit } from "./rate-limit";
import { adminInsert, adminStorageConfigured } from "./supabase";

const TOKEN = () => process.env.ADMIN_API_TOKEN ?? "";

/**
 * Admin access control. The admin API does not exist (404) unless a strong
 * ADMIN_API_TOKEN and the database service key are configured. Tokens are
 * compared in constant time; attempts are rate-limited.
 */
export function requireAdmin(request: Request): Response | null {
  if (TOKEN().length < 32 || !adminStorageConfigured()) return json({ error: "not_found" }, 404);
  const limited = rateLimit(`admin:${clientIp(request)}`, 30, 60_000);
  if (!limited.ok) return json({ error: "rate_limited" }, 429, { "Retry-After": String(limited.retryAfter) });
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(TOKEN()).digest();
  if (!given || !timingSafeEqual(a, b)) return json({ error: "unauthorized" }, 401);
  return null;
}

/** Append-only audit trail. Never pass personal data here — references and counts only. */
export async function audit(action: string, entry: { table?: string; ref?: string; affected?: number; note?: string } = {}) {
  try {
    await adminInsert("audit_log", {
      actor: "admin-api",
      action,
      target_table: entry.table ?? null,
      target_ref: entry.ref ?? null,
      affected: entry.affected ?? null,
      note: entry.note?.slice(0, 500) ?? null,
    });
  } catch (err) {
    console.error("[audit] could not write audit entry:", err instanceof Error ? err.message : err);
  }
}
