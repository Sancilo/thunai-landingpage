"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { analyticsConsented } from "@/lib/consent/cookies";
import { CONSENT_EVENT } from "./consent/CookieConsent";

const DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const SRC = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js";

/**
 * Loads the analytics script ONLY after the visitor opts in to analytics
 * (and only if a provider is configured and no GPC/DNT signal is present).
 * CTA clicks from elements marked data-cta="…" data-cta-at="…" go through
 * track(), which also checks consent before anything is sent.
 */
export function Analytics() {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cta]");
      if (el) track("CTA Click", { cta: el.dataset.cta, location: el.dataset.ctaAt });
    };
    document.addEventListener("click", onClick, { capture: true });

    const maybeLoad = () => {
      if (!DOMAIN || !analyticsConsented()) return;
      window.plausible ??= Object.assign((...args: unknown[]) => { (window.plausible!.q ??= []).push(args); }, {});
      setLoad(true);
    };
    maybeLoad();
    window.addEventListener(CONSENT_EVENT, maybeLoad);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener(CONSENT_EVENT, maybeLoad);
    };
  }, []);

  return load ? <Script src={SRC} data-domain={DOMAIN} strategy="lazyOnload" /> : null;
}
