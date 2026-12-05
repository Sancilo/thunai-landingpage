import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";
import { LazyHowItWorks } from "../how/LazyHowItWorks";

export function How() {
  return (
    <section className="sect how" id="how" aria-labelledby="how-title">
      <div className="shell">
        <header className="sect__head">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="h2 reveal" id="how-title" style={d(".06s")}>Four gentle steps.<br />Nothing for them to learn.</h2>
          <p className="lede reveal" style={d(".1s")}>
            Your parents don’t download anything or press a button. Their phone simply rings — and a familiar,
            unhurried voice says hello in their own language.
          </p>
        </header>
        <LazyHowItWorks />
      </div>
    </section>
  );
}
