import { guard, json } from "@/lib/api-guard";
import { VERSIONS } from "@/lib/legal/versions";
import { insertRow, storageConfigured } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** POST /api/consent/cookies — anonymous proof of a cookie choice (random id, choice, version). No IP, no identity. */
export async function POST(request: Request) {
  const g = await guard(request, { key: "ck", limit: 20, windowMs: 10 * 60_000, maxBody: 512 });
  if ("response" in g) return g.response;
  const { id, analytics, version } = g.body;
  if (typeof id !== "string" || !UUID.test(id) || typeof analytics !== "boolean" || version !== VERSIONS.cookieConsent) {
    return json({ error: "invalid" }, 422);
  }
  if (!storageConfigured()) return new Response(null, { status: 204 });
  try {
    await insertRow("cookie_consent_log", { id, analytics, version });
  } catch (err) {
    console.error("[cookie-consent] storage error:", err instanceof Error ? err.message : err);
    return json({ error: "storage_failed" }, 502);
  }
  return new Response(null, { status: 201 });
}
