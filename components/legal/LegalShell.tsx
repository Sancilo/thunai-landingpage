import Link from "next/link";
import type { ReactNode } from "react";
import { legalReviewComplete, missingCompanyFields } from "@/lib/legal/company";
import { EFFECTIVE_DATE } from "@/lib/legal/versions";
import { Brand } from "../BrandMark";
import { CookieSettingsButton } from "../consent/CookieSettingsButton";

export const LEGAL_PAGES = [
  ["/privacy-policy", "Privacy Policy"],
  ["/terms-and-conditions", "Terms & Conditions"],
  ["/cookie-policy", "Cookie Policy"],
  ["/parent-consent", "Parent Consent"],
  ["/data-deletion", "Data Requests"],
  ["/contact", "Contact"],
] as const;

type Props = {
  path: (typeof LEGAL_PAGES)[number][0];
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  version?: string;
  toc?: [string, string][];
  children: ReactNode;
};

export function LegalShell({ path, eyebrow, title, intro, version, toc, children }: Props) {
  const missing = missingCompanyFields().length;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="lg-nav">
        <div className="shell lg-nav__in">
          <Brand href="/" />
          <Link className="btn btn--solid" href="/#early-access">Join Early Access</Link>
        </div>
        <nav className="lg-tabs" aria-label="Legal and privacy pages">
          <div className="shell lg-tabs__in">
            {LEGAL_PAGES.map(([href, label]) => (
              <Link key={href} href={href} className={href === path ? "is-on" : ""} aria-current={href === path ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <main id="main" className="lg">
        <article className="shell lg__in">
          <p className="eyebrow"><span className="eyebrow__dot" aria-hidden="true" />{eyebrow}</p>
          <h1 className="lg__h1">{title}</h1>
          {version && <p className="lg__updated">Version {version} · Effective {EFFECTIVE_DATE}</p>}

          {!legalReviewComplete && (
            <div className="lg__draft" role="note">
              <strong>Draft — pending review by a qualified Indian lawyer. Not yet in effect.</strong>{" "}
              Text in <mark className="ph">[BRACKETS]</mark> must be completed by the company
              {missing > 0 ? ` (${missing} required company detail${missing === 1 ? "" : "s"} still missing)` : ""}, and
              notes marked “For legal review” must be resolved before launch.
            </div>
          )}

          {intro && <div className="lg__intro">{intro}</div>}

          {toc && toc.length > 0 && (
            <nav className="lg__toc" aria-label="On this page">
              <p>On this page</p>
              <ol>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
            </nav>
          )}

          <div className="lg__body">{children}</div>
        </article>
      </main>

      <footer className="lg-foot">
        <div className="shell lg-foot__in">
          <nav aria-label="Legal">
            {LEGAL_PAGES.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
            <CookieSettingsButton className="lg-foot__btn" />
          </nav>
          <span>© 2026 Thunai · A companion — not a medical or emergency service.</span>
        </div>
      </footer>
    </>
  );
}
