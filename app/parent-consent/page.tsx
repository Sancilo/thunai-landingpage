import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal/LegalShell";
import { Review, Sec } from "@/components/legal/Ph";
import { ParentConsentForm } from "@/components/privacy/ParentConsentForm";
import { company } from "@/lib/legal/company";
import { VERSIONS } from "@/lib/legal/versions";

export const metadata: Metadata = {
  title: "Parent Consent — Thunai",
  description: "Thunai only calls a parent with their own consent. How it works, what parents agree to, and how to change your mind.",
  alternates: { canonical: "/parent-consent" },
};

const STEPS = [
  ["A family member joins early access", "They tell us about themselves and their parent’s city — never the parent’s phone number."],
  ["The parent gives their own consent", "Here, or with someone helping them. Each part is a separate choice, and the parent chooses language, times and what family may see."],
  ["Thunai confirms with the parent", "Before the first call, Thunai confirms directly with the parent, on their phone, in their language."],
  ["The parent stays in control", "They can change times, pause, or stop at any time — by saying “stop” on a call, or through us."],
];

export default function ParentConsent() {
  return (
    <LegalShell path="/parent-consent" eyebrow="Parent consent" title="Thunai calls a parent only with their own consent" version={VERSIONS.parentConsent}
      intro={<p>Family members often set things up for their parents — and that’s welcome. But a phone call from an AI assistant is the parent’s decision. So Thunai asks the parent directly, separately for each part, and never takes a family member’s word as consent.</p>}
    >
      <Sec id="how" title="How it works">
        <ol className="pc-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="pc-steps__n" aria-hidden="true">{i + 1}</span><div><strong>{t}</strong><p>{d}</p></div></li>
          ))}
        </ol>
        <Review>This authorisation model treats the parent as the Data Principal giving independent consent (DPDP s.6) and the family member as the account holder. Confirm it, including: how the parent’s identity and consent are verified by phone; how consent is recorded on calls; whether a family member’s contract can continue after a parent withdraws; and the telecom position under TRAI’s TCCCPR, 2018 (as amended) for automated calls to the parent.</Review>
      </Sec>

      <Sec id="who" title="Who can give consent">
        <ul>
          <li><strong>The parent</strong> who will receive the calls — on their own, or with someone helping them who reads each part aloud and ticks only what the parent agrees to.</li>
          <li><strong>A legally appointed guardian</strong>, only if the parent cannot decide for themselves — after we verify the appointment. This can’t be done through the online form.</li>
          <li><strong>Not</strong> a family member acting alone, however well-meaning.</li>
        </ul>
        <Review>Guardian route: confirm verification requirements under DPDP s.9 and the DPDP Rules for persons with disability (guardians appointed under the Rights of Persons with Disabilities Act, 2016 or the National Trust Act, 1999), and how to handle a parent whose capacity changes over time.</Review>
      </Sec>

      <Sec id="what" title="What the parent agrees to">
        <ul>
          <li><strong>Automated calls</strong> (required) — at the frequency and times chosen, from a computer voice that says it is an AI assistant.</li>
          <li><strong>Voice processing</strong> (required) — what is said on the call is turned into text so Thunai can respond and prepare summaries.</li>
          <li><strong>Medicine reminders</strong> (optional) — reminders based on a schedule set by family or a caregiver. Thunai is not a doctor and never gives medical advice.</li>
          <li><strong>Family updates</strong> (optional) — only the kinds of update the parent picks, only to the person they name.</li>
        </ul>
        <p>Each consent is recorded with the date, time, the version of the wording, and whether someone helped. Read more in our <Link className="link" href="/privacy-policy">Privacy Policy</Link>.</p>
        <Review>Parent-facing notices and consent wording must be available in the parent’s language (DPDP s.5(3): English or any Eighth Schedule language). Commission professional legal translations into Tamil, Malayalam, Telugu, Hindi and Kannada before this form, or any phone consent, goes live.</Review>
      </Sec>

      <Sec id="stop" title="Changing your mind">
        <p>A parent can pause, change or stop Thunai at any time, whoever set it up or pays for it: say “stop” on any call (once calls begin), use the <Link className="link" href="/data-deletion">Data Requests</Link> page, or <Link className="link" href="/contact">contact us</Link>.</p>
      </Sec>

      <Sec id="form" title="Give your consent">
        <ParentConsentForm supportEmail={company("supportEmail")} />
      </Sec>
    </LegalShell>
  );
}
