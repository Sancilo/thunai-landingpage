# Deploying THUNAI

**Status: not deployed.** There was no existing hosting, domain or deployment
pipeline, and deploying needs your accounts and your go-ahead. Everything below
is prepared and was tested against a local production build.

## Recommended: Vercel

Built by the makers of Next.js: automatic HTTPS, preview deployments for every
change, instant rollback, and a Mumbai (`bom1`) region for low latency in India.

1. **Put the project in Git** (e.g. a private GitHub repository) and push it.
2. **Create the database** — a Supabase project in the **Mumbai (ap-south-1)** region.
   Create the tables with `npm run db:migrate` (put the "Session pooler" connection string
   in `.env.local` as `SUPABASE_DB_URL` first), then confirm with `npm run db:check`. Or paste
   `supabase/migrations/0001_early_access.sql`, then `0002_privacy_management.sql`, into its SQL
   editor. Both are safe to re-run. Copy the project URL, the anon /
   publishable key and — only if you will use the admin API — the service-role key.
3. **Import the repository into Vercel.** Framework and build settings are detected
   automatically (`npm run build`). Use Node.js 22 or later.
   The demo's audio is **not** made on Vercel: the build skips that step on build servers and
   ships the MP3s in `public/audio/demo/`. Make them on your machine first (`npm run voices:setup`
   once, then `npm run build` or `npm run voices`), listen, and commit them with `lib/demo-audio.json`.
4. **Environment variables** — set for the **Production** environment
   (see `.env.example`):

   | Variable | Required | Notes |
   |---|---|---|
   | `NEXT_PUBLIC_SITE_URL` | yes | `https://www.your-domain.in` — canonical, sitemap, previews |
   | `NEXT_PUBLIC_LEGAL_NAME` | yes | parent company name, shown on every legal page (no CIN or address is shown) |
   | `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_SUPPORT_PHONE` | yes | support / privacy contact |
   | `NEXT_PUBLIC_GRIEVANCE_OFFICER_*` (NAME, DESIGNATION, EMAIL, ADDRESS) | yes | Grievance Officer block on Privacy & Contact |
   | `NEXT_PUBLIC_JURISDICTION_CITY` | yes | courts named in the Terms |
   | `NEXT_PUBLIC_*_PROVIDER`, `NEXT_PUBLIC_DATA_LOCATION` | when agreements are signed | processors listed in the Privacy Policy |
   | `NEXT_PUBLIC_LEGAL_REVIEW_COMPLETE` | after lawyer sign-off | `true` hides the draft banner and review notes |
   | `SUPABASE_URL` | for sign-ups | server only |
   | `SUPABASE_ANON_KEY` | for sign-ups | server only (anon or publishable key) |
   | `SUPABASE_SERVICE_ROLE_KEY` + `ADMIN_API_TOKEN` | for the admin API | server only, **Production only** — see Privacy operations |
   | `RETENTION_*_DAYS` + `NEXT_PUBLIC_RETENTION_*` | before launch | periods approved by counsel |
   | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | optional | analytics, loaded only after a visitor accepts analytics cookies |

   Leave `NEXT_PUBLIC_SITE_URL` **unset for Preview** deployments: previews then
   stay out of search engines automatically (`noindex`, robots `Disallow: /`).
5. **Domain & HTTPS** — add your domain in Vercel and create the DNS records it
   shows (an A record for the apex domain and a CNAME for `www`). The certificate
   is issued and renewed automatically. The site already sends HSTS and
   upgrade-insecure-requests once it runs on `https://`.
6. **Optional:** set the function region to `bom1` (Project → Settings → Functions)
   so the sign-up API runs next to the Mumbai database.

## Production settings check (before you share the link)

- [ ] `https://your-domain/api/health` → `{"status":"ok","storage":"configured"}`
- [ ] Submit one real registration from the site → the row appears in Supabase, then delete it
- [ ] `/robots.txt` allows crawling and lists `https://your-domain/sitemap.xml`
- [ ] Page source: `<link rel="canonical" href="https://your-domain">`, `og:image` on your domain
- [ ] Every legal page shows real company details — no highlighted `[PLACEHOLDER]` and no draft banner
      (the banner disappears only once `NEXT_PUBLIC_LEGAL_REVIEW_COMPLETE=true` — set it only after lawyer sign-off)
- [ ] Fresh browser: the cookie banner appears; with “Reject non-essential” no analytics request is made
- [ ] `/api/admin/requests` without a token → 401 on Production, 404 on Preview
- [ ] One test parent-consent and one data request appear in Supabase, then erase them via the admin API
- [ ] Social preview looks right (paste the URL into a link-preview debugger, e.g. LinkedIn Post Inspector)
- [ ] `npm run qa -- https://your-domain` passes (it skips writing a test row while storage is connected)
- [ ] Run PageSpeed Insights on the live URL for authoritative Lighthouse scores
- [ ] Have a native speaker listen to the demo in each language on an Android phone and an iPhone

## Privacy operations: data requests, export, erasure, retention

Requests from `/data-deletion` and consents from `/parent-consent` land in the
database with status `received` / `pending_verification`. **Nothing is acted on
automatically.** A person verifies who is asking first, then uses the admin API.

**Turn it on** only on the production deployment: set `SUPABASE_SERVICE_ROLE_KEY`
and `ADMIN_API_TOKEN` (≥32 random characters, `openssl rand -hex 32`). Without both,
every `/api/admin/*` route answers 404. Never set them for Preview deployments.

```bash
T="Authorization: Bearer $ADMIN_API_TOKEN"; B=https://your-domain

# 1. the queue (status: received | verified | completed | rejected)
curl -s -H "$T" "$B/api/admin/requests?status=received"

# 2. after you have confirmed the person's identity (e.g. called back the registered number)
curl -s -H "$T" -X POST "$B/api/admin/requests/THN-DR-XXXX-XXXX" -d '{"action":"verify","note":"called back on registered number"}'

# 3. then one of: export (access request) · withdraw (stop calls / contact) · erase (delete)
curl -s -H "$T" -X POST "$B/api/admin/requests/THN-DR-XXXX-XXXX" -d '{"action":"export"}'
curl -s -H "$T" -X POST "$B/api/admin/requests/THN-DR-XXXX-XXXX" -d '{"action":"withdraw"}'
curl -s -H "$T" -X POST "$B/api/admin/requests/THN-DR-XXXX-XXXX" -d '{"action":"erase"}'
#    or close it: {"action":"complete"} · {"action":"reject","note":"could not verify"}
```

- `export`, `withdraw` and `erase` refuse to run until the request is `verified` (409).
- Records are matched on the last 10 digits of the mobile number and/or the email given.
  **Check the export before sending it** — a shared family phone can match more than one person.
- Every admin action is written to `audit_log` (action, table, reference, row count — no
  names, numbers or contents). The table is append-only: even the service key cannot
  change or delete entries.
- **Not covered by the API yet:** email/SMS replies to the requester, data held by
  providers outside the database (hosting logs, analytics, future telephony/speech
  vendors), and backups. Those need a written procedure — see COMPLIANCE_REVIEW.md.

**Retention.** Set the `RETENTION_*_DAYS` values your lawyer approves (and the matching
`NEXT_PUBLIC_RETENTION_*` wording for the Privacy Policy), then schedule:

```bash
curl -s -H "$T" -X POST "$B/api/admin/retention" -d '{"dryRun":true}'    # shows what would go
curl -s -H "$T" -X POST "$B/api/admin/retention" -d '{"dryRun":false}'   # deletes it
```

With no period configured it returns 409 and deletes nothing; tables without a period are
listed as `skipped`. Run the dry run first, then schedule the real purge (e.g. a weekly
Vercel Cron Job or a GitHub Action holding the token as a secret).

## Rollback

- **Vercel:** Deployments → choose the last good deployment → **Promote to Production**.
  Takes seconds; no rebuild.
- **Self-hosted:** tag every release (`git tag v1.0.0`). To roll back:
  `git checkout <previous-tag> && npm ci && npm run build && <restart the service>`.
- Database changes are additive (new tables and columns); rolling back the site never needs a database
  rollback. Note: the 0002 policies require the three early-access consents, so a site older than
  Phase 4 can no longer save sign-ups against a 0002 database.

## Uptime & error monitoring

- Monitor **`GET /api/health`** every 1–5 minutes (e.g. Better Stack, UptimeRobot).
  Alert on non-200, and on `"storage":"not_configured"` (sign-ups would not be saved).
- Monitor **`GET /`** for a 200 as a second check.
- Server errors from the sign-up API are logged as `[early-access] storage error: …`
  (Vercel → Logs). Visitors always see an honest “not saved — please try again” message.

## Security notes

- **Secrets:** Supabase values are read at runtime on the server; a build with test
  secrets was scanned and they appear nowhere in the browser bundle (or the build output).
- **Database:** row-level security allows the public key to insert only — and only rows carrying the
  required consents; it cannot read, change or delete anything. Verified against a local Postgres with
  24 policy tests (see COMPLIANCE_REVIEW.md). The service-role key bypasses RLS: production only.
- **Sign-up API:** same-origin check, 8 KB body limit, Zod validation, honeypot + time-trap
  bot filters, and a rate limit of 5 submissions per IP per 10 minutes.
- **Rate limiting is in-memory per server instance.** That’s sound for a single server and
  a reasonable deterrent on serverless. Before a large paid campaign, add a platform rule
  (Vercel Firewall rate-limit on `/api/early-access`) or a shared store such as Upstash Redis.
- **Self-hosting behind a proxy:** make sure the proxy *overwrites* `X-Forwarded-For`
  (nginx: `proxy_set_header X-Forwarded-For $remote_addr;`), or clients could dodge the limit.
- **CSP** is strict except for `'unsafe-inline'` scripts, which Next.js needs for statically
  generated pages. A nonce-based CSP is possible later via middleware, at the cost of
  rendering pages dynamically.

## Self-hosting alternative

Any Node.js 22+ server: `npm ci && npm run build && npm run start` (port 3000), behind an
HTTPS reverse proxy (Caddy or nginx), with the environment variables above and a process
manager (systemd or PM2) to restart it.
