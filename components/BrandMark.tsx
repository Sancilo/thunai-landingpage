import { Logo } from "./ui/Logo";

/**
 * Logo + wordmark lockup used in the nav and footer ("Thunai" only). Its accessible name is its visible text.
 */
export function Brand({ size = 38, href = "#top" }: { size?: number; href?: string }) {
  return (
    <a className="brand" href={href}>
      <Logo size={size} className="brand__logo" load="eager" alt="" />
      <span className="brand__word">Thunai</span>
    </a>
  );
}

export function Eyebrow({ children, light = false, className = "" }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={`eyebrow ${light ? "eyebrow--light" : ""} reveal ${className}`.trim()}>
      <span className="eyebrow__dot" aria-hidden="true" />
      {children}
    </p>
  );
}
