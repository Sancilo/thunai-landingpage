# THUNAI: legal, privacy and compliance review (Phase 4)

**Status on 5 December 2026: draft. No lawyer has reviewed it yet.**

This document records what the website does about privacy and consent, how Indian law
applies as far as we could research it, and what is still open. **It is not legal advice.
It does not claim that Thunai complies with any law.** Having policies and features in place
does not make a business compliant. Compliance depends on how Thunai actually operates,
which contracts it signs, and a qualified Indian lawyer's review of all of this.

Statements about laws and their start dates come from secondary sources (law-firm notes,
the PIB press release, news reports) found in December 2026. **Check each one against the
official Gazette (egazette.gov.in) and the regulator's own site before relying on it.**

---

## 1. Summary

| Area | Built and tested | Not done or not verified |
|---|---|---|
| Legal pages | Privacy Policy, Terms & Conditions, Cookie Policy, Parent Consent, Data Requests & Deletion, Contact. All linked in every footer and checked at 360–1440px | Lawyer review; company details (31 placeholders on the Privacy Policy alone); translations into the parents' languages |
| Cookies | Banner with equal-weight **Accept all / Reject non-essential / Customize**; nothing optional runs before consent; "Cookie Settings" in every footer; Global Privacy Control / Do Not Track honoured | Analytics provider's own data practices (no provider is switched on yet) |
| Early-access consent | Three separate, unticked boxes (privacy acknowledgement with 18+ declaration, service contact, optional marketing); purpose and withdrawal notice; consent version + text hash stored | Age is self-declared only; no double opt-in for marketing |
| Parent consent | The parent consents themselves, or with a helper who is present. A family member alone or a guardian **cannot** submit; guardians go through manual verification; medicine-status sharing is blocked without the medicine consent | **Phone verification of the parent (OTP or call-back) is not built**; there is no calling system yet |
| Data rights | Request form (delete, withdraw, access, correct, nominate, grievance) → reference number → admin API: verify → export / withdraw / erase; append-only audit log | Replies to requesters; data held by outside providers; backups; response timelines |
| Retention | Periods set by configuration; the purge refuses to run until a period is set; dry-run mode | The periods themselves (company and counsel to decide) |
| Security | Server-only keys, RLS insert-only, rate limits, CSP and headers, admin token with constant-time compare | No encryption-at-rest claim, no certification, no penetration test, rate limits in memory only |

---

## 2. Laws reviewed and their current status

### 2.1 Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025

- **Status (reported):** the Rules were notified on 13 Nov 2025 (G.S.R. 846(E)), together
  with the Act's commencement notification (G.S.R. 843(E)). They start in phases:
  - **Immediately:** the Data Protection Board.
  - **13 Nov 2026:** Consent Manager registration.
  - **13 May 2027:** the core obligations on Data Fiduciaries, including notice, consent,
    security, breach intimation, retention and rights.

  News reports (Oct 2026) say the Board has been constituted but is not yet working.
- **Applies to Thunai:** yes. Thunai processes digital personal data in India and would be
  the **Data Fiduciary**. Its hosting, database, telephony and speech vendors would be
  **Data Processors**.
- **What the site already does, ahead of the commencement date:**
  - **Itemised notice (s.5):** what is collected, why, and how to withdraw and complain.
  - **Consent (s.6):** separate, unbundled and unticked; refusing marketing never blocks
    the service; withdrawal is as easy as giving consent.
  - **Proof of consent:** each record stores the wording version, a SHA-256 hash of the exact
    text shown, and a timestamp.
  - **Rights (ss.11–14):** access, correction, erasure, nomination and grievance, all through
    the request form.
  - **Guardian route (s.9):** a guardian is never accepted through the self-service form.
- **Open:**
  - Which purposes rest on consent (s.6) and which on legitimate use (s.7).
  - Notice contents under Rule 3.
  - Translations under s.5(3), so the notice can be read in Eighth Schedule languages.
  - Verifying guardians for persons with disability (s.9 and the Rules).
  - Retention and erasure periods (s.8(7)).
  - Logs: the Rules reportedly require keeping them at least one year.
  - Breach intimation to the Board: reportedly a detailed report within 72 hours.
  - Grievance resolution: reportedly within 90 days at most.
  - Whether Thunai could be named a Significant Data Fiduciary. This is unlikely at launch,
    but it handles health information about elderly people.

### 2.2 IT Act, 2000 and SPDI Rules, 2011: these apply now

- **Status (reported):** in force **until 13 May 2027**. DPDP s.44(2) omits IT Act s.43A
  from that date, and the SPDI Rules fall away with it.
- **Applies:** yes, to Thunai as a "body corporate". Medical records and history, and health
  conditions, are **sensitive personal data or information**. The future calling service
  (medicine schedules, how a parent is feeling) would collect them. The website does not
  collect them today: its forms ask for no medical details, and the data-request form warns
  people not to type any.
- **Requirements to meet:**
  - A published privacy policy (Rule 4).
  - Written consent before collecting sensitive data, with limits on purpose and retention
    (Rule 5).
  - A named Grievance Officer who resolves complaints within one month (Rule 5(9)).
  - Conditions on disclosure (Rule 6).
  - "Reasonable security practices" (Rule 8): IS/IEC 27001 or an approved code, with
    documented policies.
- **Open:** the Grievance Officer's name and address; a documented security programme;
  a written consent flow for the calling service, which does not exist yet.

### 2.3 CERT-In Directions (28 April 2022)

- **Applies:** yes. They cover service providers and body corporates.
- **Requirements:** report cyber incidents of the listed types **within 6 hours**; keep ICT
  system logs for **180 days within India**; sync clocks to NTP/NIC/NPL; name a point of
  contact.
- **Open:** a log-retention setup across the hosting and database providers; a point of
  contact. See the breach plan in section 7.

### 2.4 TRAI: Telecom Commercial Communications Customer Preference Regulations, 2018 (TCCCPR)

- **Status (reported):**
  - **Feb 2025 amendment:** the **140** number series is for promotional calls and **1600**
    for service and transactional calls. It also tightened penalties and added complaint
    channels.
  - **Digital Consent Acquisition (DCA):** being rolled out with banks and telecom operators.
  - **Sept 2026 third amendment:** reported to cover call-management and caller-ID apps.
- **Applies:** almost certainly, to the **automated calls to parents** and to any SMS or
  WhatsApp contact with sign-ups. Two other things depend on it:
  - **OTP verification** would need DLT-registered SMS templates.
  - **Early-access follow-up calls** may count as promotional or service calls.
- **Not verified:**
  - How Thunai's AI calls would be classified (service vs promotional).
  - Whether a recorded consent from the parent counts as consent under TCCCPR or DCA.
  - How long consent stays valid.
  - Which calling hours are allowed.
  - How DND preferences interact with consented calls.
- **Needs specialist telecom advice before any call is made.**

### 2.5 Consumer Protection Act, 2019, E-Commerce Rules, 2020, and CCPA Dark Patterns Guidelines, 2023

- **Applies:** the Act applies once Thunai offers its service to consumers. The E-Commerce
  Rules may apply to a service sold online; counsel should confirm. The Dark Patterns
  Guidelines (effective 30 Nov 2023) list 13 patterns. A CCPA advisory of June 2025 asked
  platforms to audit themselves for them. A 2026 amendment to the E-Commerce Rules has been
  reported but **not verified**.
- **What the site does:**
  - The cookie banner gives Reject the same size, colour and weight as Accept. QA checks this
    at 360px, 430px and desktop.
  - No boxes are pre-ticked.
  - Marketing consent is never bundled with the service.
  - There is no false urgency and no confirm-shaming.
  - No prices are shown yet.
- **Terms:** the Terms say plainly that Thunai is **not a medical service** and that people
  should call 112 in an emergency. They keep consumers' statutory rights and contain **no
  indemnity clause against consumers**. Limitation wording must still be checked against
  "unfair contract term" in s.2(46).
- **Open:**
  - Pricing, refund and cancellation terms. These must avoid subscription traps and drip
    pricing.
  - Whether the E-Commerce Rules apply. If they do, they bring disclosure and grievance
    duties.

### 2.6 Other areas to raise with counsel

- **Medical regulation:** Thunai reminds people about medicines that a doctor has already
  prescribed. It does not diagnose, prescribe or give dosage advice; the Terms and the demo
  say so, and the demo's "not yet" branch only tells the family. Counsel should confirm this
  stays outside medical-device rules for software (Medical Devices Rules, 2017) and outside
  the Telemedicine Practice Guidelines, 2020.
- **Contract law:** the family member signs up and pays, while the parent's consent is
  separate and can be withdrawn at any time. Counsel should check how this works under the
  Indian Contract Act, 1872.
- **Disability law:** the guardian route under DPDP s.9 and the Rules, and guardians
  appointed under the RPwD Act, 2016 or the National Trust Act, 1999. Also how to handle a
  parent whose mental capacity declines over time.

---

## 3. How consent works in the code

| Consent | Where | Stored | Can it be withdrawn? |
|---|---|---|---|
| Cookies | Banner and the Cookie Settings dialog | Essential first-party cookie `thunai_consent` (180 days, SameSite=Lax, Secure on HTTPS), holding a random id, the choice, version and time. An anonymous log row goes to `cookie_consent_log` (no IP column) | Yes, any time from "Cookie Settings". A new policy version asks everyone again |
| Early access: privacy acknowledgement (18+) | Join form | `privacy_ack`, `consent_version`, `consent_hashes`, `consented_at` | Through a data request (erase) |
| Early access: service contact (required) | Join form | `contact_consent`, plus the legacy `consent` column | Through a data request (withdraw); admin sets `consent=false` and `withdrawn_at` |
| Early access: marketing (optional) | Join form, unticked | `marketing_consent`, false by default | Same as above |
| Parent: automated calls, voice processing (required); medicine reminders, family updates (optional) | `/parent-consent` | `parent_consents`, starting with `status = pending_verification`, plus the version and a hash of each consent **actually given** | Through a data request; status becomes `withdrawn` and calls must stop |

The database enforces the rules too. Row-level security and CHECK constraints reject any
insert that lacks the required consents. They also reject:
- `filled_by = 'family'`;
- an assisted form with no helper named;
- medicine-status sharing without the medicine consent;
- family updates with no named recipient;
- any status other than pending.

The public key can only insert. It cannot read, change or delete.

**Changing consent wording:** edit `lib/legal/consent-texts.ts`, then bump the matching entry
in `lib/legal/versions.ts`. The stored hash shows exactly which wording each person agreed to.
Keep old versions of the wording, for example in Git history, so a hash can be matched later.

## 4. Who can authorise calls to a parent (for legal review)

1. **A family member joins early access.** They consent for themselves only, to be contacted.
2. **The parent consents in their own right**, on `/parent-consent`: alone, or with a helper
   who is present and named. A family member acting alone is shown a "share this page with
   your parent" message and cannot submit. A guardian is asked to contact Thunai and send
   documents.
3. **Phone verification (not built).** Thunai calls or texts the parent's number to confirm
   it is really them and that they agree, in their language. The consent is recorded. Only
   then is the status set to `verified`.
4. **Calls start**, but only for the purposes the parent ticked. The parent can stop
   everything at any time, including by saying so during a call (this needs the calling
   system).

The parent is treated as the Data Principal for data about themselves. The family member
never consents on the parent's behalf. Counsel should confirm this model, especially:
- how phone consent is evidenced;
- what happens to the family member's contract when a parent withdraws;
- how to handle a parent whose capacity is declining.

## 5. Data inventory

| Data | Collected from | Purpose | Stored in | Who can read | Retention |
|---|---|---|---|---|---|
| Name, mobile, parent's city; optional email, language, features, budget | Family member (join form) | Contact about early access; optional marketing | `early_access` | Admin API (service key) only | `RETENTION_EARLY_ACCESS_DAYS`, **not set** |
| Parent's name, mobile, language, call frequency and times, family contact, which updates to share, consents | Parent, or a parent with a helper | Set up consented calls once verified | `parent_consents` | Admin API only | `RETENTION_PARENT_CONSENT_DAYS`, **not set** |
| Requester's name, mobile/email, reference, details | Anyone making a data request | Verify identity and act on the request | `data_requests` | Admin API only | `RETENTION_DATA_REQUESTS_DAYS`, **not set** |
| Random id, analytics yes/no, version | Every visitor who chooses | Proof of cookie choice | `cookie_consent_log` | Admin API only | `RETENTION_COOKIE_CONSENT_LOG_DAYS`, **not set** |
| Admin action, table, reference, row count | Admin API | Accountability | `audit_log` (append-only) | Database owner | Unlimited for now: see the issues list |
| Page views and allow-listed events | Visitors who **accepted** analytics | Aggregate statistics | Analytics provider (none enabled) | Provider dashboard | Provider's policy, to be confirmed |
| IP address (in memory, for rate limiting) | Every API request | Abuse prevention | Server memory only, never written to disk or the database | Nobody | Until its rate-limit window ends (10 minutes at most), cleared within about a minute after that |
| Server and hosting logs | Hosting provider | Operations and security | Provider | Provider and Thunai | **Confirm with the provider** (CERT-In expects 180 days) |

**Not collected:** medical history, diagnoses, prescriptions, Aadhaar or other government
IDs, payment details, location, or voice recordings. Nothing a visitor says or types is recorded or
uploaded by the demo. Its voice is either the device's own speech or MP3 clips generated **once,
offline** from the fixed script with Sarvam AI (`npm run voices`). No visitor data goes to Sarvam,
and the website never calls Sarvam.

**Analytics guard:** only allow-listed event names and properties (`cta`, `location`, `lang`,
`context`, `reason`) with short slug values. Names, numbers, cities, form answers and medicine
answers cannot be sent. The QA suite checks every event.

## 6. Data rights handling

- **Form:** `/data-deletion`. It requires a mobile number or email and an identity
  declaration, and it returns a reference such as `THN-DR-XXXX-XXXX`.
- **Admin API:** token-protected and invisible (404) when not configured. It does:
  `verify` → `export` / `withdraw` / `erase` → `complete` / `reject`. Data actions refuse to
  run before `verify`. Every action is audited without personal data.
  How to use it: see DEPLOYMENT.md, "Privacy operations".
- **Erase:** removes the person's rows from `early_access` and `parent_consents`, matched on
  the last 10 digits of the mobile number and/or the email. The `data_requests` row is kept
  as proof the request was handled, until its own retention period ends.
- **Gaps:**
  - No automatic acknowledgement or reply to the requester.
  - No procedure yet for copies held by providers or in backups.
  - Several people can share one phone number, so an operator must check every export before
    sending it.
  - Correction and nomination are handled manually.
  - No response timeline has been published yet; counsel must set it.

## 7. Draft breach response plan (for counsel and the operations owner)

1. **Detect and contain.** Revoke keys (Supabase service and anon keys, `ADMIN_API_TOKEN`),
   block the attack path, and preserve the logs.
2. **Within 6 hours of noticing:** report to CERT-In if the incident is a reportable type
   (CERT-In Directions 2022).
3. **Assess:** what data, whose, how many people, and whether any health information is
   involved.
4. **Notify affected people** without delay, in plain language and in their language: what
   happened, the likely impact, what Thunai is doing, and what they can do. This becomes a
   DPDP Rules requirement from the core commencement date.
5. **Notify the Data Protection Board.** From the core commencement date the Rules reportedly
   require an initial intimation, then a detailed report within 72 hours.
6. **Record it:** timeline, decisions, notifications sent, and lessons learned.

Owner, contacts and escalation list: **[TO BE ASSIGNED]**. Rehearse once before launch.

## 8. Missing company information

Each item is set by an environment variable (see `.env.example`). Until it is set, the
legal pages show a highlighted placeholder and a review banner counting what is missing.

**Required before launch:** parent company name · support email · support phone ·
Grievance Officer name, designation and email · city of jurisdiction.

**Company decision (Dec 2026):** the site names only the product (Thunai), its parent company,
and the support email and phone — **no company registration number (CIN) and no postal
addresses** (registered office or Grievance Officer). Counsel to confirm this is enough, in
particular: Companies Act 2013 s.12(3)(c) (name, registered office address and CIN on "official
publications"), the Consumer Protection (E-Commerce) Rules 2020 if they come to apply once paid
plans are sold (legal name, geographic address, customer-care and grievance contacts), and
SPDI Rule 5(9) / the DPDP Rules for the Grievance Officer's contact details. The Contact page
shows a "For legal review" note about this until `NEXT_PUBLIC_LEGAL_REVIEW_COMPLETE=true`.

**Also needed:** support hours · hosting, database, telephony, speech and analytics
providers (list them only once agreements are signed) · data storage location · retention
period for each data set · audio recording policy for calls · response timelines for data
requests and grievances · liability cap, if any · arbitration or mediation clause, if any ·
service areas · pricing, refund and cancellation terms · owner of the breach response plan.

## 9. Items for a qualified Indian lawyer

Each item also appears as a "For legal review" note on the page it affects. Those notes stay
visible until `NEXT_PUBLIC_LEGAL_REVIEW_COMPLETE=true`.

1. Thunai's roles: Data Fiduciary under DPDP; body corporate under the IT Act and SPDI Rules;
   whether the E-Commerce Rules apply.
2. A legal basis for each purpose (DPDP s.6 consent vs s.7 legitimate use), and notice
   contents against s.5 and Rule 3.
3. Health information as sensitive data under SPDI Rule 5 (applies until 13 May 2027), and
   the written-consent flow for the calling service.
4. The parent-authorisation model: parent as Data Principal, family as account holder.
   Includes Contract Act points, how phone consent is evidenced, and what happens to the
   family's contract when a parent withdraws.
5. The guardian and disability route under DPDP s.9, the Rules, the RPwD Act and the National
   Trust Act; declining capacity.
6. **TRAI TCCCPR classification of the AI calls** (service vs promotional, DLT, 140/1600
   series, DCA consent, DND, calling hours), plus SMS/OTP templates. Get specialist telecom
   advice.
7. Retention periods: purpose limitation, CERT-In logs (180 days), DPDP Rules logs (at least
   one year, reported), and how long proof of consent is kept after erasure.
8. Processor contracts (DPDP s.8(2)) and any data stored outside India (s.16).
9. Security: SPDI Rule 8 now, and the DPDP Rules' safeguards later. Do not publish any
   encryption or certification claim until it is verified.
10. Breach duties to CERT-In and the Board, and the plan in section 7.
11. Rights wording, response timelines and the Board escalation route.
12. Grievance Officer requirements: SPDI Rule 5(9) now, the DPDP Rules and possibly the
    E-Commerce Rules later.
13. Translations of the parent-facing notice and consent into Tamil, Malayalam, Telugu, Hindi
    and Kannada (DPDP s.5(3)). Commission professional legal translations.
14. Terms: the medical disclaimer; no clause that is an "unfair contract term" under s.2(46);
    liability cap; dispute resolution; jurisdiction.
15. Future pricing, refunds and cancellation against the Dark Patterns Guidelines and the
    Consumer Protection Act.
16. Medical regulation: confirm medicine reminders fall outside medical-device rules for
    software and outside the telemedicine rules.

## 10. Technical issues and limitations

- **No phone verification of parents yet.** The consents stay `pending_verification`, and
  nothing may start until verification exists. It needs an SMS or calling provider with
  TRAI-registered templates.
- **Self-declared age** on the join form (18+). There is no age verification.
- **In-memory rate limits** reset for each server instance. Before large campaigns, add a
  platform rule or a shared store (see DEPLOYMENT.md).
- **The audit log is append-only and has no retention.** It holds no personal data, but
  archiving it after a set period needs a database-owner procedure (disable the trigger,
  archive, re-enable), recorded outside the log.
- **Admin notes are free text.** Operators must not put personal data in them; the code
  cannot enforce this.
- **No requester notifications.** References are shown on screen only.
- **The service-role key bypasses RLS.** Set it only on Production, never on Preview
  deployments.
- **Erasure covers our own database only.** It does not reach backups, provider logs or
  analytics.
- **Tested against a local Postgres** with a small PostgREST emulator, not against a live
  Supabase project. Run the production check in DEPLOYMENT.md after connecting Supabase.
- **The legal pages are English only.**
- **No accessibility audit by assistive-technology users.** Automated checks and keyboard
  checks pass.

## 11. Verification evidence (5 Dec 2026)

| Test | Result | What it covers |
|---|---|---|
| `npm run qa` against a production build | **112/112** (`qa-report.txt`; 116 in all — the 4 real-submission checks are skipped while a database is connected) | Cookie banner and dialog: no analytics before consent; equal-weight buttons at 360px, 430px and desktop; Escape and focus. Legal pages, tabs, contents and placeholders. `/privacy` and `/terms` 308 redirects. Footer links. Family-only and guardian blocks. Unticked defaults. Medicine-status lock. Data-request validation. Admin API hidden. The original 63 Phase 1–3 checks |
| Row-level-security tests on a local Postgres | **24/24** | The public key can insert only with the required consents; it cannot read, update or delete; `family`/`verified` inserts are rejected; the audit log stays append-only even for the service role; migration 0002 is safe to re-run |
| End-to-end: website API → PostgREST emulator → Postgres | **37/37** | Versions and hashes stored; medicine-status removed without consent; family-only consent returns 422; admin returns 401 without a token; export refused before verification; withdraw and erase work and leave other people's data alone; no personal data in the audit log; retention returns 409 when unconfigured |
| Retention purge (`RETENTION_COOKIE_CONSENT_LOG_DAYS=30`) | Pass | The dry run matched 1 row and deleted 0; the purge deleted only the 40-day-old row; both runs were audited |

## 12. Sources (secondary unless marked; verify against official texts)

- PIB, DPDP Rules 2025 explainer (official): static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf
- Bar & Bench, "MeitY notifies final Digital Personal Data Protection Rules, 2025"
- Mondaq, "A closer look at the DPDP Rules 2025"
- CADP, "DPDP Act commencement and Data Protection Board notified"
- Legal500, "What happens to existing SPDI Rules after full DPDP enforcement"
- Mondaq, "6 hours to report cyber incidents to CERT-In" (CERT-In Directions, 28 Apr 2022)
- TRAI press releases (official): PR No. 48 of 2025; PR No. 119 of 2026 (trai.gov.in)
- Sigma Chambers, "2025 TCCCPR amendments"; Mondaq, "TRAI–RBI Digital Consent Acquisition pilot"
- MediaNama (Sept 2026), on the 140/1600 series and call-management apps
- Mondaq, "CCPA issues Guidelines for Prevention and Regulation of Dark Patterns, 2023 (effective 30 Nov 2023)"
- Official texts to check: the DPDP Act 2023, the DPDP Rules 2025 (egazette.gov.in), the
  IT Act 2000 and SPDI Rules 2011 (indiacode.nic.in / meity.gov.in), TCCCPR 2018 and its
  amendments (trai.gov.in), the Consumer Protection Act 2019 and the CCPA Guidelines
  (consumeraffairs.nic.in)
