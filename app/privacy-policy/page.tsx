import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal/LegalShell";
import { Ph, Review, Sec, Tbd } from "@/components/legal/Ph";
import { CONSENT_MAX_AGE_DAYS } from "@/lib/consent/cookies";
import { PUBLIC_RETENTION } from "@/lib/legal/retention";
import { VERSIONS } from "@/lib/legal/versions";

export const metadata: Metadata = {
  title: "Privacy Policy — Thunai",
  description: "What Thunai collects from families and parents, why, who it is shared with, how long it is kept, and your rights.",
  alternates: { canonical: "/privacy-policy" },
};

const TOC: [string, string][] = [
  ["who", "Who we are"], ["summary", "Summary"], ["collect", "Information we collect"], ["purposes", "Why we use it"],
  ["ai", "Automated calls and AI"], ["sharing", "Who we share it with"], ["storage", "Where it is stored"],
  ["retention", "How long we keep it"], ["rights", "Your rights"], ["delete", "Deletion and withdrawal"],
  ["security", "Security"], ["breach", "If something goes wrong"], ["children", "Children and guardians"],
  ["cookies", "Cookies"], ["grievance", "Grievance Officer"], ["changes", "Changes to this policy"],
];

const keep = (v: string | null, what: string) => v ?? <Tbd>{what} RETENTION PERIOD — to be set by the company with counsel</Tbd>;

export default function PrivacyPolicy() {
  return (
    <LegalShell path="/privacy-policy" eyebrow="Privacy" title="Privacy Policy" version={VERSIONS.privacyPolicy} toc={TOC}
      intro={<p>Thunai is a voice companion that calls elderly parents in their own language and shares updates with their family. Because we handle personal details about two groups of people — family members and parents — this policy explains, for each, what we collect, why, and the choices you have.</p>}
    >
      <Sec id="who" title="1. Who we are">
        <p>
          Thunai is a product of <Ph k="legalName" /> (“Thunai”, “we”, “us”), which operates this website and the Thunai
          service. For any question about this policy, contact us at <Ph k="supportEmail" link="mailto" />, call{" "}
          <Ph k="supportPhone" link="tel" />, or write to our Grievance Officer (section 15).
        </p>
        <p>
          <strong>Current stage:</strong> Thunai is in early access. The website collects early-access registrations and
          parents’ consent preferences. <strong>No calls are being made yet.</strong> Sections marked “when the calling
          service starts” describe what will happen later, and will be confirmed to you before anything begins.
        </p>
        <Review>Confirm Thunai’s role as “Data Fiduciary” under the Digital Personal Data Protection Act, 2023 (DPDP Act) and as a “body corporate” under the IT Act, 2000 / SPDI Rules, 2011; and whether the Consumer Protection (E-Commerce) Rules, 2020 apply to the service model.</Review>
      </Sec>

      <Sec id="summary" title="2. Summary">
        <ul>
          <li>We collect only what we need: for early access, your name, mobile number and your parent’s city.</li>
          <li>We never call a parent because a family member asked us to. <strong>Parents give their own consent</strong> before any call.</li>
          <li>Every consent is separate, optional consents are optional, and you can withdraw any of them at any time.</li>
          <li>We do not sell personal data and do not use it for advertising.</li>
          <li>The website does not ask for medical information. When the calling service starts, health-related information will be handled only with the parent’s explicit consent (section 3.3).</li>
          <li>You can ask for a copy of your data, correction, deletion, or raise a grievance from our <Link className="link" href="/data-deletion">Data Requests</Link> page.</li>
        </ul>
      </Sec>

      <Sec id="collect" title="3. Information we collect">
        <h3>3.1 From family members joining early access</h3>
        <ul>
          <li><strong>Required:</strong> full name, mobile number, the city your parent lives in.</li>
          <li><strong>Optional:</strong> email address, your parent’s preferred language, features you’re interested in, an expected monthly budget range.</li>
          <li><strong>Your choices:</strong> that you confirmed you are 18+ and read this policy; your consent to be contacted about early access; your separate, optional consent to marketing — each with the date, time and version of the wording you agreed to.</li>
        </ul>

        <h3>3.2 From parents (Parent Consent form)</h3>
        <ul>
          <li>How you’d like to be addressed, the mobile number Thunai should call, your preferred language, how often and at what times you’d like calls.</li>
          <li>Which updates (if any) you agree to share with which family member(s).</li>
          <li>Your consents — to automated calls, to voice processing, and optionally to medicine reminders and family updates — each with the date, time, version and whether someone helped you fill in the form.</li>
        </ul>
        <p>We do not ask family members for a parent’s phone number or other details. Parents provide their own.</p>

        <h3>3.3 When the calling service starts</h3>
        <ul>
          <li><strong>Call schedules</strong> and call records (time, duration, answered or missed).</li>
          <li><strong>Voice interactions:</strong> the audio of calls is processed to convert speech to text and hold the conversation; we create text transcripts and short summaries. Whether audio recordings are stored, and for how long: <Tbd>AUDIO RECORDING POLICY — to be decided</Tbd>.</li>
          <li><strong>Health-related information:</strong> a medicine schedule entered by family or an authorised caregiver (usually from a prescription), the parent’s answers about whether medicines and meals were taken, and anything the parent chooses to mention about how they feel. We use this only to provide reminders and the updates the parent has agreed to share.</li>
          <li>Requests the parent asks us to pass on to family.</li>
        </ul>
        <Review>Health-related information (e.g. medicine schedules, medical history) is “sensitive personal data or information” under the SPDI Rules, 2011, which remain in force until the DPDP Act’s core provisions commence (reported as 13 May 2027). Confirm the written-consent, purpose and disclosure requirements; the DPDP Act has no separate sensitive category but requires consent to be specific and informed. No health information should be collected until this is resolved and the calling service has its own consent flow.</Review>

        <h3>3.4 When you make a data or grievance request</h3>
        <p>Your name, how to contact you, your role (for example family member or parent), the type of request and any details you add.</p>

        <h3>3.5 Technical information</h3>
        <ul>
          <li><strong>Cookie choice:</strong> one essential cookie stores your cookie preferences for {CONSENT_MAX_AGE_DAYS} days. An anonymous record of the choice (a random ID, the choice and policy version — no IP address) helps us show consent was given.</li>
          <li><strong>Anti-spam:</strong> our server uses your IP address briefly, in memory, to limit repeated form submissions. It is not stored with your registration.</li>
          <li><strong>Hosting logs:</strong> our hosting provider (<Ph k="hostingProvider" />) may keep standard server logs. Their retention: <Tbd>HOSTING LOG RETENTION — confirm with provider</Tbd>.</li>
          <li><strong>Analytics:</strong> only if you opt in through the cookie banner — aggregated, privacy-friendly statistics (pages viewed, referring site, device type), never form contents. See the <Link className="link" href="/cookie-policy">Cookie Policy</Link>.</li>
        </ul>

        <h3>3.6 What we don’t collect</h3>
        <p>
          No payment details (there are no payments during early access), no government ID numbers, and no medical details
          through this website. The voice demo on our homepage runs entirely in your browser; nothing you hear or choose in
          it is sent to us.
        </p>
      </Sec>

      <Sec id="purposes" title="4. Why we use it">
        <div className="tbl" role="region" aria-label="Purposes" tabIndex={0}>
          <table>
            <thead><tr><th>Purpose</th><th>Information</th><th>Basis</th></tr></thead>
            <tbody>
              <tr><td>Contact you about early access</td><td>Name, mobile, email (if given)</td><td>Your consent</td></tr>
              <tr><td>Decide where and in which languages to launch</td><td>Parent’s city, language, features, budget range</td><td>Your consent (optional fields are optional)</td></tr>
              <tr><td>Send product news and offers</td><td>Name, mobile, email</td><td>Your separate, optional marketing consent</td></tr>
              <tr><td>Call a parent and hold the conversation</td><td>Parent’s number, language, schedule, voice</td><td>The parent’s own consent</td></tr>
              <tr><td>Medicine reminders (when the service starts)</td><td>Medicine schedule, parent’s answers</td><td>The parent’s separate, optional consent</td></tr>
              <tr><td>Share updates with family</td><td>Only the update types the parent selects</td><td>The parent’s separate, optional consent</td></tr>
              <tr><td>Handle your rights and grievances</td><td>Request details</td><td>Required to respond; legal obligation</td></tr>
              <tr><td>Keep the website secure and prevent spam</td><td>IP address (in memory, briefly)</td><td><Tbd>LEGAL BASIS — counsel to confirm (e.g. legitimate use under DPDP s.7)</Tbd></td></tr>
            </tbody>
          </table>
        </div>
        <p>We do not use your information for any purpose you haven’t been told about here. If we ever want to, we’ll ask first.</p>
        <Review>Map each purpose to the DPDP Act’s consent (s.6) or legitimate uses (s.7) before the core provisions commence; confirm notice contents against s.5 and Rule 3 (itemised data, specific purpose, how to withdraw, how to complain to the Board).</Review>
      </Sec>

      <Sec id="ai" title="5. Automated calls and AI">
        <ul>
          <li>Thunai’s calls are made by a computer voice (an AI assistant), not a person, and it says so.</li>
          <li>Speech recognition and summaries are automated and can be wrong — for example mishearing a word. Summaries are informational and must not be relied on for medical decisions.</li>
          <li>Thunai does not make decisions with legal or similar significant effects about anyone.</li>
          <li>Which speech and voice technology providers process call audio: <Ph k="speechProvider" />.</li>
        </ul>
      </Sec>

      <Sec id="sharing" title="6. Who we share it with">
        <ul>
          <li><strong>Family members</strong> — only the update types a parent has agreed to share, only with the family member(s) the parent named. Family members never see a parent’s full transcripts unless the parent agrees.</li>
          <li><strong>Service providers who process data on our behalf:</strong> website hosting (<Ph k="hostingProvider" />), database (<Ph k="databaseProvider" />), telephony when calls start (<Ph k="telephonyProvider" />), speech processing (<Ph k="speechProvider" />) and, only if you opt in, analytics (<Ph k="analyticsProvider" />). Data processing agreements with these providers: <Tbd>STATUS OF PROVIDER AGREEMENTS — to be confirmed; do not publish until signed</Tbd>.</li>
          <li><strong>Authorities</strong> — when we are legally required to.</li>
        </ul>
        <p>We do not sell personal data, and we do not share it for advertising.</p>
        <Review>List every processor once contracts exist; confirm the DPDP s.8(2) requirement that processing by a Data Processor be under a valid contract.</Review>
      </Sec>

      <Sec id="storage" title="7. Where it is stored">
        <p>Your information is stored with <Ph k="databaseProvider" /> in <Ph k="dataLocation" />.</p>
        <Review>If any data is stored or processed outside India, confirm the position under DPDP s.16 (transfers permitted except to countries the Government restricts by notification) and any sector-specific localisation rules; update this section with the actual locations.</Review>
      </Sec>

      <Sec id="retention" title="8. How long we keep it">
        <div className="tbl" role="region" aria-label="Retention" tabIndex={0}>
          <table>
            <thead><tr><th>Information</th><th>Kept for</th></tr></thead>
            <tbody>
              <tr><td>Early-access registrations</td><td>{keep(PUBLIC_RETENTION.earlyAccess, "EARLY ACCESS")}</td></tr>
              <tr><td>Parent consent records</td><td>{keep(PUBLIC_RETENTION.parentConsent, "PARENT CONSENT")}</td></tr>
              <tr><td>Data and grievance requests</td><td>{keep(PUBLIC_RETENTION.dataRequests, "DATA REQUEST")}</td></tr>
              <tr><td>Anonymous cookie-choice records</td><td>{keep(PUBLIC_RETENTION.cookieConsentLog, "COOKIE LOG")}</td></tr>
              <tr><td>Cookie-choice cookie (on your device)</td><td>{CONSENT_MAX_AGE_DAYS} days, then we ask again</td></tr>
            </tbody>
          </table>
        </div>
        <p>When a period ends — or sooner if you ask and the law allows — we delete the information or make it anonymous.</p>
        <Review>Set each period with reference to purpose (DPDP s.8(7) erasure once the purpose is no longer served), CERT-In log-retention directions, and the DPDP Rules’ retention provisions (reported: logs kept at least one year). Decide how long proof of consent and withdrawal is kept after erasure.</Review>
      </Sec>

      <Sec id="rights" title="9. Your rights">
        <p>Whether you are a family member or a parent, you can:</p>
        <ul>
          <li><strong>Access</strong> — ask for a summary of the personal data we hold about you and how it is used.</li>
          <li><strong>Correct and update</strong> — ask us to fix inaccurate or incomplete information.</li>
          <li><strong>Erase</strong> — ask us to delete your information (section 10).</li>
          <li><strong>Withdraw consent</strong> — at any time, as easily as you gave it.</li>
          <li><strong>Raise a grievance</strong> — with our Grievance Officer (section 15).</li>
          <li><strong>Nominate</strong> someone to exercise these rights for you if you die or become unable to.</li>
          <li><strong>Complain to the Data Protection Board of India</strong>, once its complaint processes are available, after first using our grievance process.</li>
        </ul>
        <p>Use our <Link className="link" href="/data-deletion">Data Requests</Link> page. We will verify your identity before acting, so that no one else can access or delete your information.</p>
        <Review>These rights track DPDP ss.11–14; the rights provisions are reported to commence on 13 May 2027 and the Board was reported as constituted but not yet functional (Oct 2026). We offer them now as good practice — confirm wording, response timelines (Rules reportedly cap grievance resolution at 90 days) and the Board escalation route.</Review>
      </Sec>

      <Sec id="delete" title="10. Deletion and withdrawal">
        <ul>
          <li><strong>Withdraw consent:</strong> use the <Link className="link" href="/data-deletion">Data Requests</Link> page or email <Ph k="supportEmail" link="mailto" />. Parents will also be able to say “stop” on any call once calls begin.</li>
          <li><strong>What happens:</strong> we stop the activity the consent covered. Withdrawal doesn’t affect anything done lawfully before it.</li>
          <li><strong>Deletion:</strong> we delete your registration or consent details. We may keep a minimal record that you consented and later withdrew or asked for deletion (without your contact details) where we need it to prove we respected your choice: <Tbd>WHETHER AND HOW LONG — counsel to confirm</Tbd>.</li>
          <li><strong>Accounts:</strong> Thunai does not have user accounts yet. Deleting your early-access registration removes it entirely.</li>
        </ul>
      </Sec>

      <Sec id="security" title="11. Security">
        <p>The measures below are implemented in this website’s code. We will extend and review them as the service grows.</p>
        <ul>
          <li>The site is designed to be served only over HTTPS and sends security headers that instruct browsers to keep it on HTTPS.</li>
          <li>Form submissions are validated on our server, rate-limited and filtered for automated spam.</li>
          <li>Database credentials are kept on our server and are never sent to your browser.</li>
          <li>The database is configured so that the website can only add new records; it cannot read back registrations.</li>
          <li>Administrative actions on personal data require a secret key and are recorded in an audit log.</li>
          <li>Encryption of stored data: <Tbd>ENCRYPTION AT REST — confirm with database provider</Tbd>.</li>
        </ul>
        <p>No system is perfectly secure. We will tell you promptly if a breach affects you (section 12).</p>
        <Review>Assess “reasonable security practices” under SPDI Rule 8 (currently applicable) and the DPDP Rules’ security safeguards (encryption, access control, logging) before launch. Do not add certifications or encryption claims until verified.</Review>
      </Sec>

      <Sec id="breach" title="12. If something goes wrong">
        <p>
          If a personal data breach happens, we will act to contain it, assess its impact, and inform affected people
          without undue delay with what happened, the likely consequences, what we are doing, and what you can do. We will
          also notify the authorities we are required to inform.
        </p>
        <Review>Confirm reporting duties: CERT-In Directions (April 2022) — reportable incidents within 6 hours; DPDP Rules — intimation to affected Data Principals and to the Board (reported: detailed report within 72 hours) from the core commencement date. An internal breach response plan is drafted in COMPLIANCE_REVIEW.md.</Review>
      </Sec>

      <Sec id="children" title="13. Children, and parents who need support">
        <p>Early access is for adults aged 18 or older. We do not knowingly collect information about children; if we learn that we have, we will delete it.</p>
        <p>
          A family member cannot give consent on a parent’s behalf. If a parent is unable to decide for themselves, consent
          may only come from a legally appointed guardian, whose authority we will verify before anything starts — please
          contact us rather than using the online form.
        </p>
        <Review>Confirm the guardian verification process for persons with disability under DPDP s.9 and the DPDP Rules (guardians appointed under the Rights of Persons with Disabilities Act, 2016 / National Trust Act, 1999), and how to handle declining capacity.</Review>
      </Sec>

      <Sec id="cookies" title="14. Cookies">
        <p>We use one essential cookie and, only with your permission, privacy-friendly analytics. Details and controls: <Link className="link" href="/cookie-policy">Cookie Policy</Link>. You can change your choice any time with “Cookie Settings” at the bottom of every page.</p>
      </Sec>

      <Sec id="grievance" title="15. Grievance Officer">
        <address className="lg__addr">
          <Ph k="grievanceName" />, <Ph k="grievanceDesignation" /><br />
          <Ph k="legalName" /><br />
          Email: <Ph k="grievanceEmail" link="mailto" />
        </address>
        <p>We acknowledge grievances and aim to resolve them within <Tbd>GRIEVANCE TIMELINE — counsel to confirm against SPDI Rule 5(9), the DPDP Rules and, if applicable, the E-Commerce Rules</Tbd>.</p>
      </Sec>

      <Sec id="changes" title="16. Changes to this policy">
        <p>
          Each version of this policy has a version number (shown at the top). If we make a material change, we will tell
          you before it applies to you and, where the change affects what you consented to, ask for your consent again.
          Parent-facing notices will be offered in the parent’s preferred language.
        </p>
        <Review>DPDP s.5(3) requires the option to access the notice in English or any Eighth Schedule language. Professional legal translations into Tamil, Malayalam, Telugu, Hindi and Kannada are needed before parent consent goes live.</Review>
      </Sec>
    </LegalShell>
  );
}
