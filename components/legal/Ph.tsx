import type { ReactNode } from "react";
import { PLACEHOLDER, company, legalReviewComplete, type CompanyField } from "@/lib/legal/company";

/** A company detail — its configured value, or a clearly marked placeholder. */
export function Ph({ k, link }: { k: CompanyField; link?: "mailto" | "tel" }) {
  const v = company(k);
  if (!v) return <mark className="ph">[{PLACEHOLDER[k]}]</mark>;
  if (link === "mailto") return <a className="link" href={`mailto:${v}`}>{v}</a>;
  if (link === "tel") return <a className="link" href={`tel:${v.replace(/\s+/g, "")}`}>{v}</a>;
  return <>{v}</>;
}

/** A value that must be decided by the company / counsel — never guessed. */
export function Tbd({ children }: { children: ReactNode }) {
  return <mark className="ph">[{children}]</mark>;
}

/** An inline note for the reviewing lawyer. Disappears once legal review is marked complete. */
export function Review({ children }: { children: ReactNode }) {
  if (legalReviewComplete) return null;
  return (
    <aside className="rv" role="note">
      <strong>For legal review:</strong> {children}
    </aside>
  );
}

/** A numbered section with an anchor, for the contents list. */
export function Sec({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="lg__sec" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}
