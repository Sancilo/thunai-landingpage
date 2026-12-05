import { storageConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Uptime check: 200 when the app is serving. Reports whether sign-up storage is connected. */
export function GET() {
  return Response.json(
    { status: "ok", storage: storageConfigured() ? "configured" : "not_configured", time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
