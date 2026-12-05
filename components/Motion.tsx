"use client";

import { useEffect } from "react";

/**
 * Page-wide calm motion: scroll reveals and the soft parallax light orbs.
 * Sections stay server-rendered; this only adds classes and transforms.
 * (Interactive pieces use Motion directly; the hero reveals in pure CSS.)
 */
export function Motion() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");

    /* reveal on scroll — once something has been shown it stays shown */
    const shown = new WeakSet<Element>();
    const io = new IntersectionObserver(
      entries => {
        for (const en of entries) {
          if (en.isIntersecting) {
            shown.add(en.target);
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    const watch = (root: ParentNode) => {
      const els = root instanceof Element && root.matches(".reveal") ? [root, ...root.querySelectorAll(".reveal")] : [...root.querySelectorAll(".reveal")];
      for (const el of els) if (!shown.has(el) && !el.classList.contains("is-in")) io.observe(el);
    };
    watch(document);
    // Sections that render or re-render after load (lazily hydrated ones) get revealed
    // too, and a re-render that resets an element's classes can't hide it again.
    const mo = new MutationObserver(records => {
      for (const r of records) {
        if (r.type === "childList") r.addedNodes.forEach(n => { if (n instanceof Element) watch(n); });
        else {
          const el = r.target as Element;
          if (shown.has(el) && !el.classList.contains("is-in")) el.classList.add("is-in");
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

    /* parallax light orbs (they carry suppressHydrationWarning: this can move them
       before a lazily hydrated section has hydrated) */
    const orbs = [...document.querySelectorAll<HTMLElement>("[data-par]")].map(el => ({
      el,
      host: el.closest("section") ?? document.body,
      k: parseFloat(el.dataset.par ?? "0"),
    }));

    let ticking = false;
    const update = () => {
      ticking = false;
      if (reduce.matches) return;
      const vh = innerHeight;
      for (const { el, host, k } of orbs) {
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        el.style.transform = `translate3d(0, ${(-r.top * k).toFixed(1)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();

    return () => {
      io.disconnect();
      mo.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}
