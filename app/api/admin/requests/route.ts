import { audit, requireAdmin } from "@/lib/admin";
import { json } from "@/lib/api-guard";
import { adminSelect } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["received", "verified", "completed", "rejected"]);

/** GET /api/admin/requests?status=received — the request queue (admin only). */
export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const status = new URL(request.url).searchParams.get("status") ?? "received";
  if (!STATUSES.has(status)) return json({ error: "invalid_status" }, 422);
  const rows = await adminSelect("data_requests", `status=eq.${status}&order=created_at.asc&select=reference,created_at,type,role,full_name,mobile,email,given_reference,details,status,verified_at`);
  await audit("list_requests", { table: "data_requests", affected: rows.length, note: `status=${status}` });
  return json({ requests: rows }, 200);
}
