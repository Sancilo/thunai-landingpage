"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type DashView = { id: string; label: string; content: ReactNode };

/**
 * The dashboard preview's Overview / Calls / Medicines / Family tabs.
 * The views themselves are server-rendered and passed in; this only switches
 * between them. Keyboard: ←/→ move between tabs, Home/End jump to the ends.
 */
export function DashTabs({ brand, end, profile, views }: { brand: ReactNode; end: ReactNode; profile: ReactNode; views: DashView[] }) {
  const [active, setActive] = useState(views[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = views.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(views[to].id);
    tabs.current[to]?.focus();
  };

  return (
    // className never changes here, so React leaves the scroll-reveal's "is-in" alone (and
    // suppressHydrationWarning: the reveal may add it before this hydrates)
    <div className="dash surface reveal" data-view={active} role="region" aria-label="Family dashboard preview — demo data" suppressHydrationWarning>
      <span className="dash__ribbon" aria-hidden="true">Demo · sample data</span>

      <header className="dash__top">
        {brand}
        <div className="dash__tabs" role="tablist" aria-label="Dashboard views">
          {views.map((v, i) => (
            <button
              key={v.id}
              ref={el => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`dash-tab-${v.id}`}
              className="dash__tab"
              aria-selected={v.id === active}
              aria-controls={`dash-view-${v.id}`}
              tabIndex={v.id === active ? 0 : -1}
              onClick={() => setActive(v.id)}
              onKeyDown={e => onKey(e, i)}
            >
              {v.label}
            </button>
          ))}
        </div>
        {end}
      </header>

      <div className="dash__body">
        {profile}
        {views.map(v => (
          <div
            key={v.id}
            role="tabpanel"
            id={`dash-view-${v.id}`}
            aria-labelledby={`dash-tab-${v.id}`}
            className="dash__view"
            hidden={v.id !== active}
            tabIndex={0}
          >
            {v.content}
          </div>
        ))}
      </div>
    </div>
  );
}
