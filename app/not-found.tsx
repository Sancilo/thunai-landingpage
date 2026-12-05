import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="oops" id="main">
      <div className="oops__in">
        <Logo size={88} load="eager" alt="" />
        <p className="oops__code" aria-hidden="true">404</p>
        <h1>This page has wandered off.</h1>
        <p>The page you’re looking for isn’t here. Let’s get you back home.</p>
        <div className="oops__act">
          <Link className="btn btn--solid" href="/">Back to Thunai</Link>
          <Link className="btn btn--ghost" href="/#early-access">Join Early Access</Link>
        </div>
      </div>
    </main>
  );
}
