"use client";

/** Last-resort error page if the root layout itself fails. Self-contained styles. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#F8F5EF", color: "#293B35", fontFamily: "Georgia, serif", textAlign: "center", padding: 24 }}>
        <div style={{ maxWidth: 480 }}>
          <h1 style={{ fontWeight: 400, fontSize: 32 }}>Thunai is having a moment.</h1>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "#4E5E58" }}>Please try again shortly.</p>
          <button onClick={reset} style={{ marginTop: 16, padding: "12px 22px", borderRadius: 999, border: 0, background: "#293B35", color: "#F8F5EF", fontSize: 16, cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
