"use client";

import { Suspense, lazy, type ComponentType } from "react";

/** Resolves once the element with this id comes within `margin` of the viewport. */
function whenNear(id: string, margin: string) {
  return new Promise<void>(resolve => {
    const el = document.getElementById(id);
    if (!el || !("IntersectionObserver" in window)) return resolve();
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); resolve(); }
    }, { rootMargin: `${margin} 0px` });
    io.observe(el);
  });
}

/**
 * Lazy hydration for heavy interactive sections below the fold.
 *
 * On the server the component renders normally, so the full HTML (and its
 * content for search engines) is in the page from the start. In the browser
 * its JavaScript is only fetched — and the server HTML only hydrated — when
 * the section comes near the viewport. Until then React leaves the server
 * HTML untouched, so nothing changes visually.
 */
export function lazyOnVisible<P extends object>(
  anchorId: string,
  load: () => Promise<ComponentType<P>>,
  margin = "300px",
) {
  const Lazy = lazy(async () => {
    if (typeof window !== "undefined") await whenNear(anchorId, margin);
    return { default: await load() };
  });
  return function LazyOnVisible(props: P) {
    return (
      <Suspense fallback={null}>
        <Lazy {...props} />
      </Suspense>
    );
  };
}
