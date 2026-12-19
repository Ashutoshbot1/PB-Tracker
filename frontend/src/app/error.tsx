"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap auth">
      <div className="auth-card sheet">
        <p className="eyebrow">Something broke</p>
        <h1 style={{ marginTop: 8 }}>Couldn&apos;t load this</h1>
        <p>The server didn&apos;t answer properly. Your saved workouts are safe. Try again in a moment.</p>
        <div className="row" style={{ marginTop: 24, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
