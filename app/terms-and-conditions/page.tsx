import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal/LegalShell";
import { Ph, Review, Sec, Tbd } from "@/components/legal/Ph";
import { VERSIONS } from "@/lib/legal/versions";

export const metadata: Metadata = {
  title: "Terms & Conditions — Thunai",
  description: "The terms for using Thunai’s website and early access, including parent consent, AI voice calls and medicine reminder limitations.",
  alternates: { canonical: "/terms-and-conditions" },
};

const TOC: [string, string][] = [
  ["about", "About these terms"], ["medical", "Not a medical service"], ["service", "The service"], ["eligibility", "Eligibility"],
  ["registration", "Registration"], ["authorisation", "Parent and family authorisation"], ["consent", "Consent and communications"],
  ["ai", "AI voice disclosure"], ["medicine", "Medicine reminder limitations"], ["use", "Permitted use"], ["duties", "Your responsibilities"],
  ["availability", "Availability"], ["third", "Third-party services"], ["ip", "Intellectual property"], ["fees", "Fees and payment"],
  ["ending", "Cancellation and termination"], ["liability", "Liability"], ["law", "Governing law and disputes"], ["contact", "Contact"], ["changes", "Changes"],
];

export default function Terms() {
  return (
    <LegalShell path="/terms-and-conditions" eyebrow="Terms" title="Terms & Conditions" version={VERSIONS.terms} toc={TOC}>
      <Sec id="about" title="1. About these terms">
        <p>
          These terms are an agreement between you and <Ph k="legalName" />, the company behind Thunai (“Thunai”, “we”).
          They apply to this website, early access and — once it starts —
          the Thunai calling service. Please read them with our <Link className="link" href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </Sec>

      <Sec id="medical" title="2. Thunai is not a medical service">
        <div className="lg__callout">
          <p><strong>Thunai is not a medical provider.</strong> It does not diagnose, treat, prescribe or give medical advice, and it does not replace doctors, nurses, pharmacists or caregivers.</p>
          <p>Thunai is <strong>not an emergency service</strong>. In an emergency, call <strong>112</strong> or your local emergency services.</p>
          <p>Medicine reminders only repeat a schedule set by family or an authorised caregiver. Always follow the advice of a qualified medical professional.</p>
        </div>
      </Sec>

      <Sec id="service" title="3. The service">
        <p><strong>Today (early access):</strong> this website, a scripted voice demo, early-access registration, and parent consent preferences. No calls are made.</p>
        <p>
          <strong>When the calling service starts:</strong> scheduled phone calls to a parent by an AI voice assistant in
          their chosen language, gentle reminders based on schedules set by family or caregivers, and updates shared with
          family members the parent has chosen. Details, any plans and prices will be set out before you sign up.
        </p>
        <p>Service areas and supported phone networks: <Tbd>SERVICE AREAS — to be confirmed</Tbd>.</p>
      </Sec>

      <Sec id="eligibility" title="4. Eligibility">
        <p>You must be at least 18 years old and able to enter into a binding contract under Indian law. Parents who receive calls must be adults who have given their own consent (section 6).</p>
      </Sec>

      <Sec id="registration" title="5. Registration">
        <ul>
          <li>Joining early access tells us you’d like to hear from us. It is free, creates no subscription, and does not guarantee a place.</li>
          <li>Please give accurate information and keep it up to date.</li>
          <li>Thunai does not have user accounts yet. When it does, you’ll be responsible for keeping your login secure.</li>
        </ul>
      </Sec>

      <Sec id="authorisation" title="6. Parent and family authorisation">
        <ul>
          <li><strong>Family members cannot consent on a parent’s behalf.</strong> A family member may set things up, but Thunai will only call a parent who has given their own, informed consent — confirmed directly with the parent before the first call.</li>
          <li>If a parent cannot make this decision, consent may only come from a legally appointed guardian, whose authority we will verify.</li>
          <li>If you set Thunai up for a parent, you confirm that you have told them about it and will not pressure them to agree.</li>
          <li>A parent can change their preferences, pause or stop Thunai at any time, regardless of who set it up or pays for it.</li>
          <li>Family updates are shared only as the parent allows. The parent’s wishes come first.</li>
        </ul>
        <p>See <Link className="link" href="/parent-consent">Parent Consent</Link> for how this works.</p>
        <Review>Validate the authorisation model (family as account holder, parent as Data Principal giving independent consent) under the DPDP Act and the Indian Contract Act, 1872, including how the family member’s contract interacts with the parent’s right to withdraw.</Review>
      </Sec>

      <Sec id="consent" title="7. Consent and communications">
        <ul>
          <li>We contact you about early access only if you agree. Marketing messages are a separate, optional choice.</li>
          <li>You can withdraw any consent at any time from the <Link className="link" href="/data-deletion">Data Requests</Link> page.</li>
          <li>Calls and messages will be made in line with applicable telecom regulations and the preferences you and the parent register.</li>
        </ul>
        <Review>Obtain telecom regulatory advice on how Thunai’s automated calls to parents are classified under TRAI’s Telecom Commercial Communications Customer Preference Regulations, 2018 (as amended in 2025 and 2026) — e.g. service vs. promotional, DLT registration, 140/1600 number series, consent registration (Digital Consent Acquisition), DND preferences and permitted calling hours.</Review>
      </Sec>

      <Sec id="ai" title="8. AI voice disclosure">
        <ul>
          <li>Thunai calls are made by a computer voice (AI), not a person. It identifies itself as an AI assistant.</li>
          <li>It can misunderstand speech, accents or background noise. Summaries are automated and may contain errors.</li>
          <li>Do not rely on Thunai for decisions about health, safety or money.</li>
        </ul>
      </Sec>

      <Sec id="medicine" title="9. Medicine reminder limitations">
        <ul>
          <li>Reminders follow a schedule entered by family or an authorised caregiver. Thunai does not check, change or recommend medicines or doses.</li>
          <li>A parent may say they haven’t taken a medicine or not wish to answer; Thunai will not pressure them, and will share this only if the parent has agreed.</li>
          <li>Reminders can be missed or delayed (for example network problems or an unanswered call). Thunai does not guarantee that medicines are taken.</li>
          <li>Family and caregivers remain responsible for care arrangements and for keeping the schedule accurate.</li>
        </ul>
      </Sec>

      <Sec id="use" title="10. Permitted use">
        <p>You may use Thunai only for its intended purpose. You must not:</p>
        <ul>
          <li>Register someone without telling them, or use Thunai to monitor anyone against their wishes.</li>
          <li>Provide false information or impersonate anyone.</li>
          <li>Disrupt, overload, scrape or try to gain unauthorised access to the website or service, or submit automated registrations.</li>
          <li>Use Thunai to harass anyone, or in breach of any law.</li>
        </ul>
      </Sec>

      <Sec id="duties" title="11. Your responsibilities">
        <ul>
          <li>Keep contact details, schedules and family contacts accurate.</li>
          <li>Tell us promptly if a parent wants to stop, or if circumstances change.</li>
          <li>Keep independent arrangements for emergencies and day-to-day care.</li>
        </ul>
      </Sec>

      <Sec id="availability" title="12. Availability">
        <p>During early access the website and any service are provided as they are, without a guaranteed level of availability. We may change, pause or discontinue features, and will give reasonable notice of significant changes where we can.</p>
      </Sec>

      <Sec id="third" title="13. Third-party services">
        <p>Thunai depends on others, including telecom networks, cloud hosting (<Ph k="hostingProvider" />), database (<Ph k="databaseProvider" />), telephony (<Ph k="telephonyProvider" />) and speech technology (<Ph k="speechProvider" />). Their outages or changes can affect Thunai, and we are not responsible for services we don’t control.</p>
      </Sec>

      <Sec id="ip" title="14. Intellectual property">
        <p>The Thunai name, logo, design, voice scripts and content belong to <Ph k="legalName" /> or its licensors. You may not copy or reuse them without permission.</p>
      </Sec>

      <Sec id="fees" title="15. Fees and payment">
        <p>Early access is free. If we introduce paid plans, the price, taxes, billing cycle, renewal, cancellation and refund terms will be shown clearly before you buy, and nothing will be charged without your express agreement.</p>
        <p>Payment terms: <Tbd>NOT APPLICABLE YET — to be drafted with the pricing model</Tbd>.</p>
        <Review>Paid plans must comply with the Consumer Protection Act, 2019, the Consumer Protection (E-Commerce) Rules, 2020 (if applicable) and the CCPA Guidelines for Prevention and Regulation of Dark Patterns, 2023 (e.g. no subscription traps, drip pricing or false urgency).</Review>
      </Sec>

      <Sec id="ending" title="16. Cancellation and termination">
        <ul>
          <li>You can leave early access, and a parent can stop Thunai, at any time, without giving a reason — see <Link className="link" href="/data-deletion">Data Requests</Link>.</li>
          <li>We may suspend or end access if these terms are seriously breached, for example misuse that affects a parent’s wellbeing, after notice where reasonable.</li>
          <li>What happens to data after cancellation is explained in the <Link className="link" href="/privacy-policy#retention">Privacy Policy</Link>.</li>
        </ul>
      </Sec>

      <Sec id="liability" title="17. Liability">
        <p>
          We will provide Thunai with reasonable care and skill. To the extent permitted by law, we are not liable for
          indirect or consequential losses, or for losses caused by events outside our reasonable control.{" "}
          <strong>Nothing in these terms excludes or limits any liability that cannot be excluded or limited under Indian
          law, or your rights as a consumer under the Consumer Protection Act, 2019.</strong>
        </p>
        <p>Any overall cap on liability: <Tbd>LIABILITY CAP, IF ANY — counsel to decide</Tbd>.</p>
        <Review>Confirm that limitation and disclaimer wording is not an “unfair contract term” under s.2(46) of the Consumer Protection Act, 2019. These terms deliberately contain no consumer indemnity clause.</Review>
      </Sec>

      <Sec id="law" title="18. Governing law and disputes">
        <ul>
          <li>These terms are governed by the laws of India.</li>
          <li>Please contact our Grievance Officer first — most concerns can be resolved quickly.</li>
          <li>Subject to your rights as a consumer, the courts at <Ph k="jurisdictionCity" /> have jurisdiction. Consumers may also approach the Consumer Disputes Redressal Commissions under the Consumer Protection Act, 2019.</li>
        </ul>
        <p>Alternative dispute resolution: <Tbd>ARBITRATION / MEDIATION, IF ANY — counsel to decide</Tbd>.</p>
      </Sec>

      <Sec id="contact" title="19. Contact and grievances">
        <p>
          Email <Ph k="supportEmail" link="mailto" /> or call <Ph k="supportPhone" link="tel" />. Grievance Officer:{" "}
          <Ph k="grievanceName" /> (<Ph k="grievanceDesignation" />), <Ph k="grievanceEmail" link="mailto" />. More on our{" "}
          <Link className="link" href="/contact">Contact</Link> page.
        </p>
      </Sec>

      <Sec id="changes" title="20. Changes to these terms">
        <p>We will show the version number at the top of this page and tell you about material changes before they take effect.</p>
      </Sec>
    </LegalShell>
  );
}
