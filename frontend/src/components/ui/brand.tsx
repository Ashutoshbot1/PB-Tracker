import Link from "next/link";
import { BrandMark } from "@/components/ui/icons";

export function Brand({ href = "/" }: { href?: "/" | "/home" | "/workouts" }) {
  return (
    <Link href={href} className="brand" aria-label="PB Tracker home">
      <BrandMark className="brand-mark" />
      <span>PB Tracker</span>
    </Link>
  );
}

/** Two plates on one end of the footer's barbell rule. */
function Plates() {
  return (
    <span className="footer-plates" aria-hidden>
      <span />
      <span />
    </span>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap wrap-wide">
        <div className="footer-bar" aria-hidden>
          <Plates />
          <span className="footer-bar-line" />
          <Plates />
        </div>
        <div className="footer-row">
          <Brand />
          <nav aria-label="Footer" className="footer-links">
            <Link href="/#how">How it works</Link>
            <Link href="/#faq">FAQ</Link>
            <Link href="/workouts">My workouts</Link>
          </nav>
        </div>
        <p className="footer-credit">
          © {year} PB Tracker · Made by <span>Ashutosh</span>
        </p>
      </div>
    </footer>
  );
}
