import { audit, requireAdmin } from "@/lib/admin";
import { json } from "@/lib/api-guard";
import { adminDelete, adminPatch, adminSelect, eq } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Req = { reference: string; type: string; mobile: string | null; email: string | null; status: string };
const ACTIONS = new Set(["verify", "export", "erase", "withdraw", "complete", "reject"]);

/** Match on the last 10 digits so "+91 98765 43210" and "9876543210" find the same records. */
const byMobile = (m: string) => `mobile=like.*${m.replace(/\D/g, "").slice(-10)}`;

async function findSubject(r: Req) {
  const out: Record<string, Record<string, unknown>[]> = { early_access: [], parent_consents: [], data_requests: [] };
  for (const table of Object.keys(out)) {
    const seen = new Set<unknown>();
    const queries = [r.mobile && byMobile(r.mobile), r.email && table !== "parent_consents" && eq("email", r.email)].filter(Boolean) as string[];
    for (const q of queries) for (const row of await adminSelect(table, `${q}&select=*`)) if (!seen.has(row.id)) { seen.add(row.id); out[table].push(row); }
  }
  return out;
}

/**
 * POST /api/admin/requests/{reference}  { action, note? }
 *   verify   — mark identity as confirmed (do this only after contacting the person)
 *   export   — return all personal data held about the person        (verified only)
 *   erase    — delete their early-access and parent-consent records  (verified only)
 *   withdraw — record withdrawal of consents, stop all activity       (verified only)
 *   complete / reject — close the request
 * Every action is written to the append-only audit log (references and counts only).
 */
export async function POST(request: Request, ctx: { params: Promise<{ reference: string }> }) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const { reference } = await ctx.params;
  if (!/^THN-DR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(reference)) return json({ error: "invalid_reference" }, 422);
  const body = (await request.json().catch(() => ({}))) as { action?: string; note?: string };
  const action = body.action ?? "";
  if (!ACTIONS.has(action)) return json({ error: "invalid_action" }, 422);

  const [r] = (await adminSelect("data_requests", `${eq("reference", reference)}&select=reference,type,mobile,email,status`)) as Req[];
  if (!r) return json({ error: "not_found" }, 404);
  const now = new Date().toISOString();
  const needsVerified = ["export", "erase", "withdraw"].includes(action);
  if (needsVerified && r.status !== "verified") return json({ error: "verify_first", message: "Confirm the requester’s identity, then call action=verify first." }, 409);

  if (action === "verify") {
    await adminPatch("data_requests", eq("reference", reference), { status: "verified", verified_at: now });
    await audit("verify_request", { table: "data_requests", ref: reference, note: body.note });
    return json({ ok: true, status: "verified" }, 200);
  }

  if (action === "export") {
    const data = await findSubject(r);
    const counts = Object.fromEntries(Object.entries(data).map(([t, rows]) => [t, rows.length]));
    await audit("export_data", { table: "*", ref: reference, affected: Object.values(counts).reduce((a, b) => a + b, 0), note: JSON.stringify(counts) });
    return json({ reference, exported_at: now, data }, 200);
  }

  if (action === "erase") {
    const counts: Record<string, number> = {};
    for (const table of ["early_access", "parent_consents"]) {
      let n = 0;
      if (r.mobile) n += (await adminDelete(table, byMobile(r.mobile))).length;
      if (r.email && table === "early_access") n += (await adminDelete(table, eq("email", r.email))).length;
      counts[table] = n;
    }
    await adminPatch("data_requests", eq("reference", reference), { status: "completed", completed_at: now });
    await audit("erase_data", { table: "early_access,parent_consents", ref: reference, affected: counts.early_access + counts.parent_consents, note: JSON.stringify(counts) });
    return json({ ok: true, erased: counts }, 200);
  }

  if (action === "withdraw") {
    const counts: Record<string, number> = { early_access: 0, parent_consents: 0 };
    if (r.mobile) {
      counts.early_access += (await adminPatch("early_access", byMobile(r.mobile), { consent: false, contact_consent: false, marketing_consent: false, withdrawn_at: now })).length;
      counts.parent_consents += (await adminPatch("parent_consents", byMobile(r.mobile), { status: "withdrawn", withdrawn_at: now })).length;
    }
    if (r.email) counts.early_access += (await adminPatch("early_access", eq("email", r.email), { consent: false, contact_consent: false, marketing_consent: false, withdrawn_at: now })).length;
    await adminPatch("data_requests", eq("reference", reference), { status: "completed", completed_at: now });
    await audit("withdraw_consent", { table: "early_access,parent_consents", ref: reference, affected: counts.early_access + counts.parent_consents, note: JSON.stringify(counts) });
    return json({ ok: true, withdrawn: counts }, 200);
  }

  const status = action === "complete" ? "completed" : "rejected";
  await adminPatch("data_requests", eq("reference", reference), { status, completed_at: now });
  await audit(`${action}_request`, { table: "data_requests", ref: reference, note: body.note });
  return json({ ok: true, status }, 200);
}
