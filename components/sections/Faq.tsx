import { FAQ } from "@/lib/faq";
import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";

export function Faq() {
  return (
    <section className="sect faq" id="faq" aria-labelledby="faq-title">
      <div className="shell faq__in">
        <header className="faq__head">
          <Eyebrow>Questions</Eyebrow>
          <h2 className="h2 reveal" id="faq-title" style={d(".06s")}>Asked by<br />other children.</h2>
          <p className="reveal" style={d(".1s")}>
            Something else on your mind? <a className="link" href="#early-access" data-cta="join" data-cta-at="faq">Join early access</a> and a person will get back to you.
          </p>
        </header>
        <div className="faq__list">
          {FAQ.map(([q, a]) => (
            <details key={q} className="qa reveal">
              <summary>{q}</summary>
              <div className="qa__a"><p>{a}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
