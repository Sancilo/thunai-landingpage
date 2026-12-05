import { Check } from "lucide-react";
import { storageConfigured } from "@/lib/supabase";
import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";
import { LazyEarlyAccessForm } from "../early-access/LazyEarlyAccessForm";
import { Logo } from "../ui/Logo";

export function EarlyAccess() {
  return (
    <section className="ea" id="early-access" aria-labelledby="ea-title">
      <div className="shell">
        <div className="ea__panel">
          <div className="ea__wash" aria-hidden="true">
            <span className="orb orb--s1" data-par="0.08" suppressHydrationWarning />
            <span className="orb orb--s2" data-par="-0.05" suppressHydrationWarning />
          </div>

          <div className="ea__copy">
            <Logo size={96} className="ea__logo" alt="" />
            <Eyebrow light>Early access</Eyebrow>
            <h2 className="h2 h2--light reveal" id="ea-title" style={d(".06s")}>Be among the first<br />families.</h2>
            <p className="ea__lede reveal" style={d(".1s")}>
              We’re opening Thunai to a small group of families first. Tell us a little about your parent, and we’ll be
              in touch as early access opens in their city.
            </p>
            <ul className="ea__list reveal" style={d(".14s")}>
              <li><Check aria-hidden="true" /> Hear Thunai call <em>you</em> first, before your parent</li>
              <li><Check aria-hidden="true" /> Help shape how it speaks in your language</li>
              <li><Check aria-hidden="true" /> No obligation — leave any time</li>
            </ul>
          </div>

          <div className="ea__form reveal" style={d(".12s")}>
            <LazyEarlyAccessForm storageReady={storageConfigured()} />
          </div>
        </div>
      </div>
    </section>
  );
}
