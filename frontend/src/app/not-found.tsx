import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata: Metadata = {
  title: "Not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Brand />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className="wrap auth">
        <div className="auth-card sheet">
          <p className="eyebrow">404</p>
          <h1 style={{ marginTop: 8 }}>Nothing here</h1>
          <p>
            This page doesn&apos;t exist, or it&apos;s a workout that was deleted or isn&apos;t shared any more.
          </p>
          <div className="row" style={{ marginTop: 24, flexWrap: "wrap" }}>
            <Link href="/workouts" className="btn btn-primary">
              My workouts
            </Link>
            <Link href="/" className="btn btn-ghost">
              Home
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
