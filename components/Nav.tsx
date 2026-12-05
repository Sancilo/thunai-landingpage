"use client";

import { useEffect, useRef, useState } from "react";
import { Brand } from "./BrandMark";

import { NAV_LINKS } from "@/lib/nav";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(scrollY > 24);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); burger.current?.focus(); }
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className={`nav ${scrolled || open ? "is-scrolled" : ""}`}>
      <div className="shell nav__in">
        <Brand />
        <nav className="nav__links" aria-label="Primary">
          {NAV_LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="nav__act">
          <a className="btn btn--ghost" href="#demo" data-cta="hear_demo" data-cta-at="nav">Hear a check-in</a>
          <a className="btn btn--solid" href="#early-access" data-cta="join" data-cta-at="nav">Join Early Access</a>
        </div>
        <button
          ref={burger}
          className="burger"
          aria-expanded={open}
          aria-controls="m-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(o => !o)}
        >
          <span /><span />
        </button>
      </div>
      <div className="m-menu" id="m-menu" hidden={!open} onClick={e => (e.target as HTMLElement).closest("a") && setOpen(false)}>
        {NAV_LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        <a className="btn btn--solid" href="#early-access" data-cta="join" data-cta-at="mobile_menu">Join Early Access</a>
      </div>
    </header>
  );
}
