import { LANGS, ORDER } from "@/lib/phrases";
import { Brand } from "../BrandMark";
import { NAV_LINKS } from "@/lib/nav";
import { CookieSettingsButton } from "../consent/CookieSettingsButton";
import { LEGAL_PAGES } from "../legal/LegalShell";

export function Footer() {
  return (
    <footer className="foot">
      <div className="shell foot__in">
        <div className="foot__brand">
          <Brand size={44} />
          <p>Technology that understands distance, and speaks the language of care.</p>
          <p className="foot__langs">
            {ORDER.map(c => <span key={c} lang={c}>{LANGS[c].name}</span>)}
          </p>
        </div>
        <nav className="foot__nav" aria-label="Footer">
          <div>
            <p className="foot__h">Thunai</p>
            {NAV_LINKS.slice(0, 4).map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </div>
          <div>
            <p className="foot__h">Legal &amp; privacy</p>
            {LEGAL_PAGES.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            <CookieSettingsButton className="foot__cookie" />
          </div>
        </nav>
      </div>
      <div className="shell foot__base">
        <p>© 2026 Thunai · In early access. Website demos are scripted. Thunai is a companion — not a medical or emergency service.</p>
        <a href="#top" className="link">Back to top ↑</a>
      </div>
    </footer>
  );
}
