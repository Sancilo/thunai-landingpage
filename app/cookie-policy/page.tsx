import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { LegalShell } from "@/components/legal/LegalShell";
import { Ph, Review, Sec, Tbd } from "@/components/legal/Ph";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS } from "@/lib/consent/cookies";
import { PUBLIC_RETENTION } from "@/lib/legal/retention";
import { VERSIONS } from "@/lib/legal/versions";

export const metadata: Metadata = {
  title: "Cookie Policy — Thunai",
  description: "The cookies Thunai uses, why, for how long, and how to change your choice.",
  alternates: { canonical: "/cookie-policy" },
};

const TOC: [string, string][] = [
  ["what", "What cookies are"], ["summary", "In short"], ["categories", "Cookies by category"],
  ["consent", "How your choice works"], ["change", "Changing your mind"], ["contact", "Questions"],
];

export default function CookiePolicy() {
  return (
    <LegalShell path="/cookie-policy" eyebrow="Cookies" title="Cookie Policy" version={VERSIONS.cookiePolicy} toc={TOC}>
      <Sec id="what" title="1. What cookies are">
        <p>Cookies are small files a website stores in your browser. Similar technologies (such as local storage or tracking scripts) are covered by this policy too.</p>
      </Sec>

      <Sec id="summary" title="2. In short">
        <ul>
          <li>We set <strong>one essential cookie</strong>, which remembers your cookie choice.</li>
          <li><strong>Analytics</strong> only runs if you say yes. Until then the analytics script isn’t even loaded.</li>
          <li>We use <strong>no advertising cookies</strong>, <strong>no functional cookies</strong> and <strong>no third-party cookies</strong>.</li>
        </ul>
        <p><CookieSettingsButton className="btn btn--ghost" /></p>
      </Sec>

      <Sec id="categories" title="3. Cookies by category">
        <div className="tbl" role="region" aria-label="Cookies used" tabIndex={0}>
          <table>
            <thead><tr><th>Category</th><th>What we use</th><th>Purpose</th><th>Duration</th><th>Needs consent?</th></tr></thead>
            <tbody>
              <tr>
                <td><strong>Essential</strong></td>
                <td><code>{CONSENT_COOKIE}</code> (first-party)</td>
                <td>Stores your cookie choice (which categories you allowed, the policy version, and a random ID).</td>
                <td>{CONSENT_MAX_AGE_DAYS} days</td>
                <td>No — strictly necessary</td>
              </tr>
              <tr>
                <td><strong>Analytics</strong></td>
                <td>Privacy-friendly analytics script by <Ph k="analyticsProvider" /> — only if enabled by us and allowed by you</td>
                <td>Aggregated statistics: pages viewed, referring website, device type, and which buttons are used. Never form contents.</td>
                <td><Tbd>PROVIDER’S DATA PRACTICES AND RETENTION — confirm with provider</Tbd></td>
                <td>Yes — off until you opt in</td>
              </tr>
              <tr><td><strong>Functional</strong></td><td>None</td><td>—</td><td>—</td><td>Not used</td></tr>
              <tr><td><strong>Advertising</strong></td><td>None</td><td>—</td><td>—</td><td>Not used</td></tr>
              <tr><td><strong>Third-party</strong></td><td>None</td><td>—</td><td>—</td><td>Not used</td></tr>
            </tbody>
          </table>
        </div>
        <Review>If an analytics provider is enabled, confirm what it processes (e.g. whether IP addresses are used to derive aggregate data), where, and for how long, and update this table. If any category is introduced later, add it here and bump the cookie-consent version so visitors are asked again.</Review>
      </Sec>

      <Sec id="consent" title="4. How your choice works">
        <ul>
          <li>On your first visit, a banner offers <strong>Accept all</strong>, <strong>Reject non-essential</strong> and <strong>Customize</strong>. Rejecting is as easy as accepting.</li>
          <li>Optional categories are off by default. Nothing optional runs before you choose.</li>
          <li>If your browser sends a Global Privacy Control or Do Not Track signal, analytics stays off.</li>
          <li>We keep an anonymous record of your choice (a random ID, the choice, the policy version and the time — no IP address or identity) to show consent was given: kept for {PUBLIC_RETENTION.cookieConsentLog ?? <Tbd>RETENTION PERIOD — to be set</Tbd>}.</li>
          <li>When this policy’s version changes, we ask again.</li>
        </ul>
      </Sec>

      <Sec id="change" title="5. Changing your mind">
        <p>Use <strong>Cookie Settings</strong> at the bottom of any page to change or withdraw your choice at any time. You can also delete cookies in your browser settings; we’ll ask again on your next visit.</p>
      </Sec>

      <Sec id="contact" title="6. Questions">
        <p>Email <Ph k="supportEmail" link="mailto" />, or see <Link className="link" href="/contact">Contact</Link>.</p>
      </Sec>
    </LegalShell>
  );
}
