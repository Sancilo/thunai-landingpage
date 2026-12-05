#!/usr/bin/env node
/**
 * The website's database tables, in your Supabase project.
 *
 *   npm run db:migrate    create / update the tables — runs every file in supabase/migrations, in order
 *   npm run db:check      check the website can see each table (uses the site's own public key)
 *
 * db:migrate needs SUPABASE_DB_URL: the Postgres connection string from Supabase → your
 * project → Connect → "Session pooler" (works on any network), with your database password
 * filled in. Put it in .env.local — git-ignored, never committed, never sent to Vercel:
 *
 *   SUPABASE_DB_URL=postgresql://postgres.<project-ref>:<password>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
 *
 * It is only used here, on your machine, to run the SQL; the website itself never needs it.
 * The password is handed to psql through its environment, never on the command line, and is
 * never printed.
 *
 * Safe to run again: the migrations only create what is missing (create … if not exists,
 * drop policy if exists …), so a second run changes nothing. Each file runs in a single
 * transaction — if anything in it fails, that file leaves no half-made changes.
 * Needs the PostgreSQL client, psql (Postgres.app, or: brew install libpq).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = join(ROOT, "supabase/migrations");
nextEnv.loadEnvConfig(ROOT, false, { info: () => {}, error: console.error }); // .env, .env.local … exactly as Next.js reads them

const files = readdirSync(MIGRATIONS).filter(f => f.endsWith(".sql")).sort();
const tables = [...new Set(files.flatMap(f => [...readFileSync(join(MIGRATIONS, f), "utf8").matchAll(/create table (?:if not exists )?public\.([a-z_]+)/gi)].map(m => m[1])))];

const mode = process.argv[2] ?? "migrate";
if (mode === "migrate") await migrate();
else if (mode === "check") process.exit((await check()) ? 0 : 1);
else { console.error("Use: node scripts/db.mjs migrate | check"); process.exit(1); }

async function migrate() {
  const raw = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
  if (!raw) {
    console.error(`SUPABASE_DB_URL is not set.
  1. Supabase → your project → Connect → "Session pooler" → copy the connection string
  2. Add it to .env.local (git-ignored), with your database password in place of [YOUR-PASSWORD]:
       SUPABASE_DB_URL=postgresql://postgres.<project-ref>:<password>@<host>:5432/postgres
  3. Run again:  npm run db:migrate

  No psql? Paste each file from supabase/migrations into Supabase → SQL Editor instead, in order.`);
    process.exit(1);
  }
  let u;
  try { u = new URL(raw.replace(/^postgres:/, "postgresql:")); } catch { console.error("SUPABASE_DB_URL isn't a valid postgresql:// connection string."); process.exit(1); }
  const local = ["localhost", "127.0.0.1", "::1"].includes(u.hostname);
  const env = {
    ...process.env,
    PGHOST: u.hostname,
    PGPORT: u.port || "5432",
    PGUSER: decodeURIComponent(u.username || "postgres"),
    PGPASSWORD: decodeURIComponent(u.password),
    PGDATABASE: decodeURIComponent(u.pathname.slice(1) || "postgres"),
    PGSSLMODE: u.searchParams.get("sslmode") || (local ? "prefer" : "require"), // Supabase needs TLS
    PGCONNECT_TIMEOUT: "15",
    PGAPPNAME: "thunai-db-migrate",
  };
  const psql = findPsql();
  if (!psql) {
    console.error("psql (the PostgreSQL client) isn't installed. Install it with:  brew install libpq\nor paste each file from supabase/migrations into Supabase → SQL Editor instead, in order.");
    process.exit(1);
  }

  console.log(`Migrating ${u.hostname} / ${env.PGDATABASE} — ${files.length} file${files.length === 1 ? "" : "s"}\n`);
  for (const f of files) {
    const r = spawnSync(psql, ["-X", "-q", "-v", "ON_ERROR_STOP=1", "--single-transaction", "-f", join(MIGRATIONS, f)],
      { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    if (r.status !== 0) {
      const noConnection = /connection to server|could not connect|could not translate host|timeout expired/i.test(r.stderr);
      const why = (r.stderr || r.stdout || "").trim().split("\n").filter(l => !/NOTICE:/.test(l)); // keep the real error, not "…does not exist, skipping"
      console.error(`  ✗ ${f}\n${why.map(l => `    ${l}`).join("\n")}\n\n${noConnection
        ? "Couldn't connect to the database, so nothing was changed."
        : `Stopped: everything in ${f} was rolled back, and later files were not run.`}`);
      if (/password authentication failed|SASL|no password/i.test(r.stderr)) console.error("Check the password in SUPABASE_DB_URL (Supabase → Project Settings → Database → reset it if needed).");
      if (/could not translate host|Network is unreachable|timeout/i.test(r.stderr)) console.error("Can't reach the database — use the \"Session pooler\" connection string (the direct one needs IPv6).");
      process.exit(1);
    }
    console.log(`  ✓ ${f}`);
  }
  // let Supabase's API notice new tables straight away
  spawnSync(psql, ["-X", "-q", "-c", "notify pgrst, 'reload schema';"], { env, stdio: "ignore" });
  console.log("\nAll migrations applied.");
  if (process.env.SUPABASE_URL && !local) {
    console.log("");
    await new Promise(r => setTimeout(r, 1500));
    if (!(await check())) process.exit(1);
  }
}

function findPsql() {
  const which = spawnSync("sh", ["-c", "command -v psql"], { encoding: "utf8" }).stdout.trim();
  if (which) return which;
  const app = "/Applications/Postgres.app/Contents/Versions/latest/bin/psql";
  return existsSync(app) ? app : null;
}

/** Can the website (with its own public key) see every table? Reads nothing: asks for zero rows. */
async function check() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) { console.error("SUPABASE_URL and SUPABASE_ANON_KEY aren't set (.env / .env.local) — the website isn't connected to a database."); return false; }
  console.log(`Checking the tables the website uses (${new URL(url).hostname}):`);
  let missing = 0;
  for (const t of tables) {
    // same headers as the website: legacy JWT keys also go in Authorization, new publishable keys don't
    const res = await fetch(`${url}/rest/v1/${t}?select=*&limit=0`, { headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}) } });
    const body = await res.text();
    let state;
    if (/PGRST205/.test(body)) { state = "✗ missing — run: npm run db:migrate"; missing++; }
    else if (/Invalid API key/i.test(body)) { console.error("  ✗ Supabase rejected SUPABASE_ANON_KEY — check the key in .env"); return false; }
    else if (res.ok || res.status === 401 || res.status === 403) state = "✓ ready";
    else { state = `? unexpected reply ${res.status}`; missing++; }
    console.log(`  ${t.padEnd(22)} ${state}`);
  }
  console.log(missing ? `\n${missing} of ${tables.length} tables missing.` : `\nAll ${tables.length} tables are in place.`);
  return missing === 0;
}
