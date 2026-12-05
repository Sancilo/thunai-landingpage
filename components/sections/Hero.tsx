import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";
import { HeroLanguages, LanguagePreview } from "../hero/HeroLanguages";
import { HeroStage } from "../hero/HeroStage";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__wash" aria-hidden="true">
        <span className="orb orb--1" data-par="0.10" suppressHydrationWarning />
        <span className="orb orb--2" data-par="-0.06" suppressHydrationWarning />
        <span className="orb orb--3" data-par="0.04" suppressHydrationWarning />
      </div>

      <HeroLanguages>
        <div className="shell hero__grid">
          <div className="hero__copy">
            <Eyebrow>
              Thunai{" "}
              <span className="eyebrow__more"><span className="eyebrow__sep">·</span> a companion for your parents</span>
            </Eyebrow>

            <h1 className="hero__h1 reveal" style={d(".06s")}>
              A little care can mean everything to{" "}
              <span className="amma" lang="ta">
                அம்மா
                <svg className="amma__swash" viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M3 12.5C48 4.5 120 2.8 217 9.5" />
                </svg>
              </span>
              <span className="amma__dot">.</span>
            </h1>

            <p className="hero__sub reveal" style={d(".12s")}>
              Thoughtful conversations, gentle medicine reminders and everyday check-ins in the
              language your parents feel most comfortable speaking.
            </p>

            <div className="hero__cta reveal" style={d(".18s")}>
              <a className="btn btn--solid btn--lg" href="#early-access" data-cta="join" data-cta-at="hero">Join Early Access</a>
              <a className="btn btn--quiet btn--lg" href="#demo" data-cta="hear_demo" data-cta-at="hero">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="btn__ico"><path d="M4 3.2v9.6l8-4.8z" /></svg>
                Hear a check-in
              </a>
            </div>

            <div className="reveal" style={d(".24s")}>
              <LanguagePreview />
            </div>
          </div>

          <div className="hero__visual reveal" style={d(".2s")}>
            <HeroStage />
          </div>
        </div>
      </HeroLanguages>
    </section>
  );
}
