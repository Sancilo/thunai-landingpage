import { audit, requireAdmin } from "@/lib/admin";
import { json } from "@/lib/api-guard";
import { retentionDays, type RetentionKey } from "@/lib/legal/retention";
import { adminDelete, adminSelect } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const TABLES: Record<RetentionKey, string> = {
  earlyAccess: "early_access",
  parentConsent: "parent_consents",
  dataRequests: "data_requests",
  cookieConsentLog: "cookie_consent_log",
};

/**
 * POST /api/admin/retention  { dryRun?: boolean }
 * Deletes records older than each configured retention period. Periods are
 * never assumed: categories without a configured period are skipped, and if
 * none are configured the purge refuses to run. Schedule it (e.g. daily cron)
 * once periods are approved.
 */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const { dryRun = true } = (await request.json().catch(() => ({}))) as { dryRun?: boolean };

  const configured = (Object.keys(TABLES) as RetentionKey[]).filter(k => retentionDays(k) !== null);
  if (configured.length === 0) return json({ error: "retention_not_configured", message: "Set RETENTION_*_DAYS (approved by counsel) before purging." }, 409);

  const result: Record<string, { days: number; matched: number; deleted: number }> = {};
  for (const k of configured) {
    const days = retentionDays(k)!;
    const cutoff = new Date(Date.now() - days * 86_400_000).toISOString();
    const q = `created_at=lt.${encodeURIComponent(cutoff)}`;
    const matched = (await adminSelect(TABLES[k], `${q}&select=id`)).length;
    const deleted = dryRun ? 0 : (await adminDelete(TABLES[k], q)).length;
    result[TABLES[k]] = { days, matched, deleted };
  }
  const skipped = (Object.keys(TABLES) as RetentionKey[]).filter(k => !configured.includes(k)).map(k => TABLES[k]);
  await audit(dryRun ? "retention_dry_run" : "retention_purge", { table: Object.keys(result).join(","), affected: Object.values(result).reduce((a, r) => a + (dryRun ? r.matched : r.deleted), 0), note: JSON.stringify({ result, skipped }) });
  return json({ dryRun, result, skipped }, 200);
}
