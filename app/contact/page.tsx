import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal/LegalShell";
import { Ph, Review, Sec, Tbd } from "@/components/legal/Ph";

export const metadata: Metadata = {
  title: "Contact — Thunai",
  description: "How to reach Thunai, our Grievance Officer, and how to make privacy requests.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <LegalShell path="/contact" eyebrow="Contact" title="Contact us"
      intro={<p>We’re a small team building Thunai carefully. A person reads every message.</p>}
    >
      <div className="lg__cards">
        <section className="lg__card">
          <h2>General questions</h2>
          <p>Email: <Ph k="supportEmail" link="mailto" /></p>
          <p>Phone: <Ph k="supportPhone" link="tel" /></p>
          <p>Hours: <Tbd>SUPPORT HOURS</Tbd></p>
        </section>
        <section className="lg__card">
          <h2>Privacy requests</h2>
          <p>To get a copy of your data, correct it, delete it, withdraw consent or nominate someone, use the request form.</p>
          <p><Link className="btn btn--solid" href="/data-deletion">Make a data request</Link></p>
        </section>
      </div>

      <Sec id="grievance" title="Grievance Officer">
        <address className="lg__addr">
          <Ph k="grievanceName" /><br />
          <Ph k="grievanceDesignation" /><br />
          <Ph k="legalName" /><br />
          Email: <Ph k="grievanceEmail" link="mailto" />
        </address>
        <p>Response time: <Tbd>GRIEVANCE ACKNOWLEDGEMENT AND RESOLUTION TIMELINE — counsel to confirm</Tbd>.</p>
        <p>
          If you are not satisfied with our response, you may be able to escalate to the Data Protection Board of India
          once its complaint process is available, or approach a Consumer Disputes Redressal Commission.
        </p>
        <Review>Confirm the Grievance Officer requirements that apply now (SPDI Rule 5(9): name and contact details published; grievances redressed within one month) and later (DPDP Rules; E-Commerce Rules if applicable), and the Board escalation route once functional.</Review>
      </Sec>

      <Sec id="company" title="Company details">
        <dl className="lg__dl">
          <div><dt>Product</dt><dd>Thunai</dd></div>
          <div><dt>Parent company</dt><dd><Ph k="legalName" /></dd></div>
          <div><dt>Support email</dt><dd><Ph k="supportEmail" link="mailto" /></dd></div>
          <div><dt>Phone</dt><dd><Ph k="supportPhone" link="tel" /></dd></div>
        </dl>
        <Review>By company decision, only the product, parent company, support email and phone are shown — no CIN and no postal addresses. Confirm that is enough under Companies Act 2013 s.12(3)(c), the Consumer Protection (E-Commerce) Rules 2020 (if paid plans bring them into scope) and SPDI Rule 5(9) / the DPDP Rules.</Review>
      </Sec>

      <div className="lg__callout">
        <p><strong>Thunai is not an emergency or medical service.</strong> In an emergency, call <strong>112</strong> or your local emergency services.</p>
      </div>
    </LegalShell>
  );
}
