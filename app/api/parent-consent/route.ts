import { guard, json, reference } from "@/lib/api-guard";
import { PARENT_CONSENT } from "@/lib/legal/consent-texts";
import { textHash } from "@/lib/legal/hash";
import { VERSIONS } from "@/lib/legal/versions";
import { flatErrors, parentConsentSchema } from "@/lib/privacy/schemas";
import { insertRow, storageConfigured } from "@/lib/supabase";

/**
 * POST /api/parent-consent — records a parent's own consent and preferences.
 * Status starts as "pending_verification": no call may happen until the
 * parent has been confirmed by phone (telephony integration pending).
 * Response contains only a reference — never personal data.
 */
export async function POST(request: Request) {
  const g = await guard(request, { key: "pc", limit: 5, windowMs: 10 * 60_000, minFillMs: 2500 });
  if ("response" in g) return g.response;

  const parsed = parentConsentSchema.safeParse(g.body);
  if (!parsed.success) return json({ error: "invalid", fieldErrors: flatErrors(parsed.error) }, 422);
  if (!storageConfigured()) return json({ error: "not_configured" }, 503);

  const v = parsed.data;
  const given = { automatedCalls: true, voiceProcessing: true, medicineReminders: v.medicineReminders, familyUpdates: v.familyUpdates };
  const hashes = Object.fromEntries(Object.entries(given).filter(([, on]) => on).map(([k]) => [k, textHash(PARENT_CONSENT[k as keyof typeof PARENT_CONSENT])]));
  const ref = reference("PC");
  try {
    await insertRow("parent_consents", {
      id: crypto.randomUUID(),
      reference: ref,
      filled_by: v.filledBy,
      helper_name: v.helperName || null,
      parent_name: v.parentName,
      mobile: v.mobile,
      language: v.language,
      frequency: v.frequency,
      time_windows: v.timeWindows,
      family_contact_name: v.familyContactName || null,
      family_contact_relation: v.familyContactRelation || null,
      update_types: v.updateTypes,
      automated_calls: true,
      voice_processing: true,
      medicine_reminders: v.medicineReminders,
      family_updates: v.familyUpdates,
      consent_version: VERSIONS.parentConsent,
      consent_hashes: hashes,
      source: "web_form",
    });
  } catch (err) {
    console.error("[parent-consent] storage error:", err instanceof Error ? err.message : err);
    return json({ error: "storage_failed" }, 502);
  }
  return json({ ok: true, reference: ref }, 201);
}
