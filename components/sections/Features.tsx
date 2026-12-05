import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";
import { FeatureCards } from "../features/FeatureCards";

export function Features() {
  return (
    <section className="sect features" id="features" aria-labelledby="features-title">
      <div className="shell">
        <header className="sect__head sect__head--split">
          <div>
            <Eyebrow>What Thunai does</Eyebrow>
            <h2 className="h2 reveal" id="features-title" style={d(".06s")}>Less a reminder app.<br />More a good neighbour.</h2>
          </div>
          <p className="lede reveal" style={d(".1s")}>
            Every call is a real conversation shaped around the life your parents actually live — and it quietly
            remembers what matters, so tomorrow’s call picks up where today’s left off.
          </p>
        </header>
        <FeatureCards />
      </div>
    </section>
  );
}
