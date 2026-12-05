import { guard, json, reference } from "@/lib/api-guard";
import { dataRequestSchema, flatErrors } from "@/lib/privacy/schemas";
import { insertRow, storageConfigured } from "@/lib/supabase";

/**
 * POST /api/data-requests — deletion, withdrawal, access, correction,
 * nomination and grievance requests. Requests are verified before any action
 * is taken (see /api/admin/requests). Returns only a reference.
 */
export async function POST(request: Request) {
  const g = await guard(request, { key: "dr", limit: 5, windowMs: 10 * 60_000, minFillMs: 2000 });
  if ("response" in g) return g.response;

  const parsed = dataRequestSchema.safeParse(g.body);
  if (!parsed.success) return json({ error: "invalid", fieldErrors: flatErrors(parsed.error) }, 422);
  if (!storageConfigured()) return json({ error: "not_configured" }, 503);

  const v = parsed.data;
  const ref = reference("DR");
  try {
    await insertRow("data_requests", {
      id: crypto.randomUUID(),
      reference: ref,
      type: v.type,
      role: v.role,
      full_name: v.fullName,
      mobile: v.mobile || null,
      email: v.email || null,
      given_reference: v.reference || null,
      details: v.details || null,
    });
  } catch (err) {
    console.error("[data-requests] storage error:", err instanceof Error ? err.message : err);
    return json({ error: "storage_failed" }, 502);
  }
  return json({ ok: true, reference: ref }, 201);
}
