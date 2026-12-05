import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";

const PILLARS = [
  {
    icon: <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
    t: "Private by design",
    p: "We’re designing Thunai to protect calls and summaries in transit and in storage. We will never sell personal data or use it for advertising.",
  },
  {
    icon: <><path d="M4 7h16M4 12h10M4 17h6" /><circle cx="18" cy="16" r="3" /></>,
    t: "You set the detail",
    p: "Choose a one-line “all well” or a fuller note. Parents can ask for anything to stay between them and Thunai.",
  },
  {
    icon: <path d="M12 20.5s-7.5-4.3-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.7-7.5 10-7.5 10z" />,
    t: "Consent comes first",
    p: "Thunai introduces itself honestly as an AI companion. Parents can pause or stop it any time, just by saying so.",
  },
  {
    icon: <><rect x="4" y="9" width="16" height="7" rx="3.5" transform="rotate(-35 12 12.5)" /><path d="M9.2 8.6l5.6 7.8" /></>,
    t: "Careful with medicines",
    p: "Thunai only follows schedules set by family or an authorised caregiver. It never recommends medicines, doses or treatment.",
  },
];

export function Trust() {
  return (
    <section className="sect trust" id="trust" aria-labelledby="trust-title">
      <div className="shell">
        <header className="sect__head sect__head--center">
          <Eyebrow>Privacy &amp; dignity</Eyebrow>
          <h2 className="h2 reveal" id="trust-title" style={d(".06s")}>Their voice stays theirs.</h2>
          <p className="lede reveal" style={d(".1s")}>
            Families will trust Thunai with their most private conversations. These are the commitments we’re building
            it on — the way we’d want it built for our own parents.
          </p>
        </header>
        <ul className="pillars">
          {PILLARS.map((x, i) => (
            <li key={x.t} className="pillar reveal" style={d(`${0.04 * (i + 1)}s`)}>
              <span className="pillar__ico" aria-hidden="true"><svg viewBox="0 0 24 24">{x.icon}</svg></span>
              <h3>{x.t}</h3>
              <p>{x.p}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
