"use client";

import { Check } from "lucide-react";
import { useState } from "react";

const REQUESTS = [
  { id: "arjun", text: "“Ask Arjun to call me on Sunday.”", when: "Today, 9:04 AM" },
  { id: "eyes", text: "Would like help booking an eye check-up", when: "Tuesday" },
];

/** Parent requests with a working "Mark handled" toggle (demo data). */
export function Requests() {
  const [handled, setHandled] = useState<Record<string, boolean>>({});
  return (
    <ul className="reqs">
      {REQUESTS.map(r => (
        <li key={r.id} className={handled[r.id] ? "is-done" : ""}>
          <span className="reqs__m"><strong>{r.text}</strong><em>{r.when}</em></span>
          <button
            type="button"
            className="reqs__b"
            aria-pressed={!!handled[r.id]}
            onClick={() => setHandled(h => ({ ...h, [r.id]: !h[r.id] }))}
          >
            {handled[r.id] ? <><Check aria-hidden="true" /> Handled</> : "Mark handled"}
          </button>
        </li>
      ))}
    </ul>
  );
}
