"use client";

import { useEffect } from "react";

/** Recoverable error boundary for the page — keeps the visitor on the site. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[thunai] page error", error.digest ?? error.message); }, [error]);
  return (
    <main className="oops" id="main">
      <div className="oops__in">
        <h1>Something didn’t load properly.</h1>
        <p>It’s not you — please try again. If it keeps happening, refresh the page in a moment.</p>
        <div className="oops__act">
          <button type="button" className="btn btn--solid" onClick={reset}>Try again</button>
          <a className="btn btn--ghost" href="/">Back to Thunai</a>
        </div>
      </div>
    </main>
  );
}
