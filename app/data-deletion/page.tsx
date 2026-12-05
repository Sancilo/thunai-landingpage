import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal/LegalShell";
import { Ph, Review, Sec, Tbd } from "@/components/legal/Ph";
import { DataRequestForm } from "@/components/privacy/DataRequestForm";

export const metadata: Metadata = {
  title: "Data Requests & Deletion — Thunai",
  description: "Delete your data, withdraw consent, get a copy of your data, correct it, nominate someone or raise a grievance.",
  alternates: { canonical: "/data-deletion" },
};

export default function DataDeletion() {
  return (
    <LegalShell path="/data-deletion" eyebrow="Your data" title="Data requests and deletion"
      intro={<p>You’re in control of your information. Use this page to delete it, withdraw a consent, get a copy, correct it, nominate someone to act for you, or raise a grievance.</p>}
    >
      <Sec id="what-happens" title="What happens after you ask">
        <ol className="pc-steps">
          <li><span className="pc-steps__n" aria-hidden="true">1</span><div><strong>We receive your request</strong><p>You get a reference number straight away.</p></div></li>
          <li><span className="pc-steps__n" aria-hidden="true">2</span><div><strong>We confirm it’s you</strong><p>We contact you on the mobile number or email you gave. This protects you — no one else can delete or see your data.</p></div></li>
          <li><span className="pc-steps__n" aria-hidden="true">3</span><div><strong>We act, and tell you</strong><p>We complete the request and confirm what we did, within <Tbd>RESPONSE TIMELINE — counsel to confirm</Tbd>.</p></div></li>
        </ol>
        <Review>Set response timelines with reference to SPDI Rule 5(9) (grievances within one month, currently applicable) and the DPDP Rules (reported: grievances within a reasonable period not exceeding 90 days, from the core commencement date). Define the identity-verification method (e.g. one-time code to the registered number — requires an SMS provider with TRAI DLT-registered templates).</Review>
      </Sec>

      <Sec id="kinds" title="What you can ask for">
        <ul>
          <li><strong>Delete my data</strong> — we delete your early-access registration or parent consent details.</li>
          <li><strong>Withdraw my consent</strong> — we stop the activity it covered (for example, contacting you, or calls to a parent). Earlier lawful processing isn’t affected.</li>
          <li><strong>Get a copy / summary</strong> — we send you a copy of the personal data we hold about you and how it’s used.</li>
          <li><strong>Correct my data</strong> — we fix anything inaccurate or out of date.</li>
          <li><strong>Nominate someone</strong> — choose a person who may exercise these rights for you if you die or become unable to.</li>
          <li><strong>Raise a grievance</strong> — tell our Grievance Officer about any concern.</li>
        </ul>
      </Sec>

      <Sec id="accounts" title="Account deletion">
        <p>
          Thunai doesn’t have user accounts yet. Deleting your early-access registration removes it completely. When
          accounts launch, you’ll be able to delete your account here too, and a parent will always be able to stop
          Thunai independently of the family member’s account.
        </p>
        <p>
          We may keep a minimal record that consent was given and later withdrawn or a deletion was carried out — without
          contact details — where needed to show we respected your choice: <Tbd>WHETHER AND FOR HOW LONG — counsel to confirm</Tbd>.
        </p>
      </Sec>

      <Sec id="request" title="Make a request">
        <DataRequestForm />
        <p className="lg__small">Prefer email? Write to <Ph k="supportEmail" link="mailto" /> or our Grievance Officer at <Ph k="grievanceEmail" link="mailto" />. See also <Link className="link" href="/contact">Contact</Link>.</p>
      </Sec>
    </LegalShell>
  );
}
