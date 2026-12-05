import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";

const ico = { fill: "none", stroke: "currentColor" } as const;

export function Distance() {
  return (
    <section className="sect dist" id="why">
      <div className="shell dist__in">
        <div className="dist__copy">
          <Eyebrow>The quiet arithmetic of distance</Eyebrow>
          <h2 className="h2 reveal" style={d(".06s")}>You call on Sunday.<br />They wait all week.</h2>
          <p className="lede reveal" style={d(".1s")}>
            It isn’t love that’s missing. It’s minutes. A time zone sits between you, and the day fills up,
            and the call you meant to make on Tuesday happens on Sunday instead — eleven minutes, mostly
            logistics, and <em>“I’m fine, don’t worry.”</em>
          </p>
          <p className="reveal" style={d(".14s")}>
            Meanwhile the small things go unsaid. The tablet that ran out. The knee that’s been aching. The
            neighbour who moved away. Thunai is there on the days you can’t be — not instead of you, but so
            that when you do call, you already know.
          </p>
        </div>

        <ul className="dist__cards">
          <li className="card reveal" style={d(".06s")}>
            <span className="card__ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" {...ico}><circle cx="12" cy="12" r="9" /><path d="M12 7.5V12l3 2" /></svg>
            </span>
            <h3>The 11-minute Sunday</h3>
            <p>One rushed call a week, spent on logistics instead of on each other.</p>
          </li>
          <li className="card reveal" style={d(".12s")}>
            <span className="card__ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" {...ico}><path d="M5 9.5h14M7.5 13.5h9M4 5.5h16v13H4z" /></svg>
            </span>
            <h3>“I’m fine, don’t worry”</h3>
            <p>The sentence parents say to protect you. It hides almost everything.</p>
          </li>
          <li className="card reveal" style={d(".18s")}>
            <span className="card__ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" {...ico}><path d="M12 21s-7-4.6-7-10a7 7 0 0 1 14 0c0 5.4-7 10-7 10z" /><circle cx="12" cy="11" r="2.6" /></svg>
            </span>
            <h3>Seven thousand miles</h3>
            <p>Nobody nearby to notice the week they stopped going for their walk.</p>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function Quote() {
  return (
    <section className="quote" aria-label="Our promise">
      <div className="quote__wash" aria-hidden="true"><span className="orb orb--q" data-par="0.07" suppressHydrationWarning /></div>
      <div className="shell">
        <svg className="quote__rule" viewBox="0 0 120 8" aria-hidden="true"><path d="M0 4h44M76 4h44" /><circle cx="60" cy="4" r="3" /></svg>
        <blockquote className="reveal">
          Technology that understands distance,<br />
          <em>and speaks the language of care.</em>
        </blockquote>
        <p className="quote__by reveal" style={d(".08s")}>The idea Thunai is built around</p>
      </div>
    </section>
  );
}
