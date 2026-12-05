"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { browserOptOut, readConsent, writeConsent, type StoredConsent } from "@/lib/consent/cookies";

/**
 * The context only carries a stable function, never the consent state itself.
 * A context value that changes after load (when the cookie is read) would force
 * React to throw away the server HTML of sections that hydrate lazily (the demo,
 * How it works, the form) on small screens. Code that needs the choice reads the
 * cookie (lib/consent/cookies.ts) and listens for CONSENT_EVENT instead.
 */
type Ctx = { openSettings: () => void };
const ConsentCtx = createContext<Ctx>({ openSettings: () => {} });
export const useCookieConsent = () => useContext(ConsentCtx);

export const CONSENT_EVENT = "thunai:consent";

/**
 * Cookie banner + preferences. Nothing optional runs before a choice is made,
 * and "Reject non-essential" is exactly as easy and as prominent as "Accept all".
 */
export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<StoredConsent | null | undefined>(undefined); // undefined = not read yet
  const [open, setOpen] = useState(false);

  useEffect(() => { setConsent(readConsent()); }, []);

  const save = useCallback((analytics: boolean) => {
    const c = writeConsent({ analytics: analytics && !browserOptOut() });
    setConsent(c);
    setOpen(false);
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
    // anonymous proof of the choice: a random id, the choice and the policy version — no IP, no identity
    void fetch("/api/consent/cookies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, analytics: c.analytics, version: c.v }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  const openSettings = useCallback(() => setOpen(true), []);
  const ctx = useMemo(() => ({ openSettings }), [openSettings]);

  return (
    <ConsentCtx.Provider value={ctx}>
      {children}
      {consent === null && !open && <Banner onAccept={() => save(true)} onReject={() => save(false)} onCustomize={() => setOpen(true)} />}
      {open && <Preferences current={consent ?? null} onSave={save} onClose={() => setOpen(false)} />}
    </ConsentCtx.Provider>
  );
}

function Banner({ onAccept, onReject, onCustomize }: { onAccept: () => void; onReject: () => void; onCustomize: () => void }) {
  return (
    <section className="ck" role="region" aria-label="Cookie choices">
      <div className="ck__in">
        <p className="ck__text">
          <strong>Your choice, always.</strong> We use one essential cookie to remember this choice. With your
          permission we’d also use privacy-friendly analytics to learn which parts of this page help families.
          No advertising cookies. <Link className="link" href="/cookie-policy">Cookie Policy</Link>
        </p>
        <div className="ck__act">
          <button type="button" className="btn btn--solid ck__btn" onClick={onReject}>Reject non-essential</button>
          <button type="button" className="btn btn--ghost ck__btn" onClick={onCustomize}>Customize</button>
          <button type="button" className="btn btn--solid ck__btn" onClick={onAccept}>Accept all</button>
        </div>
      </div>
    </section>
  );
}

function Preferences({ current, onSave, onClose }: { current: StoredConsent | null; onSave: (analytics: boolean) => void; onClose: () => void }) {
  const [analytics, setAnalytics] = useState(current?.analytics ?? false);
  const optOut = browserOptOut();
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  // focus management: move focus in, trap Tab, Escape closes, return focus on close
  useEffect(() => {
    opener.current = document.activeElement;
    const el = dialog.current!;
    el.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href]")];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); (opener.current as HTMLElement | null)?.focus?.(); };
  }, [onClose]);

  const rows: { key: string; title: string; desc: string; state: "on" | "off" | "required" | "unused" }[] = [
    { key: "essential", title: "Essential", desc: "Remembers your cookie choice so we don’t ask again. The website can’t work properly without it.", state: "required" },
    { key: "analytics", title: "Analytics", desc: optOut ? "Your browser is sending a Global Privacy Control / Do Not Track signal, so analytics stays off." : "Privacy-friendly, aggregated visit statistics (pages viewed, where visitors came from, device type). Never your form details.", state: analytics && !optOut ? "on" : "off" },
    { key: "functional", title: "Functional", desc: "Not used on this website.", state: "unused" },
    { key: "advertising", title: "Advertising", desc: "Not used on this website. Thunai never uses personal data for advertising.", state: "unused" },
  ];

  return (
    <div className="ckp" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ckp__dialog" role="dialog" aria-modal="true" aria-labelledby="ckp-title" ref={dialog}>
        <h2 id="ckp-title">Cookie settings</h2>
        <p className="ckp__lede">Choose what you’re comfortable with. You can change this any time from “Cookie Settings” at the bottom of every page.</p>
        <ul className="ckp__list">
          {rows.map(r => (
            <li key={r.key} className="ckp__row">
              <div>
                <strong>{r.title}</strong>
                <p>{r.desc}</p>
              </div>
              {r.key === "analytics" ? (
                <label className="sw">
                  <input type="checkbox" role="switch" checked={analytics && !optOut} disabled={optOut} onChange={e => setAnalytics(e.target.checked)} aria-label="Analytics cookies" />
                  <span className="sw__track" aria-hidden="true" />
                </label>
              ) : (
                <span className={`ckp__tag ckp__tag--${r.state}`}>{r.state === "required" ? "Always on" : "Not used"}</span>
              )}
            </li>
          ))}
        </ul>
        <div className="ckp__act">
          <button type="button" className="btn btn--solid" data-autofocus onClick={() => onSave(analytics)}>Save choices</button>
          <button type="button" className="btn btn--ghost" onClick={() => onSave(false)}>Reject non-essential</button>
          <button type="button" className="btn btn--ghost" onClick={() => onSave(true)}>Accept all</button>
        </div>
        <p className="ckp__fine"><Link className="link" href="/cookie-policy">Read the Cookie Policy</Link></p>
      </div>
    </div>
  );
}
