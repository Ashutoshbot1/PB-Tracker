"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { plural } from "@/lib/format";

export interface Lifter {
  id: number;
  name: string;
  profilePicture: string | null;
  workouts: number;
  since: string | null;
  /** Lowercased name plus join month and year words. */
  searchText: string;
  /** sha256 of the lowercased email, for exact email matches. */
  emailHash?: string | null;
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function looksLikeEmail(text: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

/**
 * Your card on top, then everyone else, filtered by name as you type.
 * Filtering is local for now; a search API can replace it later.
 */
export function LifterGrid({ me, others }: { me: Lifter; others: Lifter[] }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const needle = deferred.trim().toLowerCase();
  const isEmail = looksLikeEmail(needle);
  const [hashed, setHashed] = useState<{ email: string; hash: string } | null>(null);

  // Emails are never sent to the browser, so a full email is matched by its hash.
  useEffect(() => {
    if (!isEmail || hashed?.email === needle) return;
    let current = true;
    sha256Hex(needle).then((hash) => {
      if (current) setHashed({ email: needle, hash });
    });
    return () => {
      current = false;
    };
  }, [isEmail, needle, hashed?.email]);

  const words = needle.split(/\s+/).filter(Boolean);
  const shown = !needle
    ? others
    : isEmail
      ? others.filter((l) => hashed?.email === needle && l.emailHash === hashed.hash)
      : others.filter((l) => words.every((word) => l.searchText.includes(word)));

  return (
    <>
      <div className="lifter-search">
        <label htmlFor="lifter-search" className="sr-only">
          Search lifters by name, full email, or the month and year they joined
        </label>
        <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="lifter-search"
          type="search"
          placeholder="Name, email or month joined"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <Link href="/workouts" className="lifter-me" aria-label={`You, ${me.name}: open your workouts`}>
        <Avatar src={me.profilePicture} size={56} />
        <div>
          <p className="lifter-name">
            {me.name} <span className="lifter-you">You</span>
          </p>
          <p className="lifter-meta">
            {plural(me.workouts, "workout")}
            {me.since && ` · since ${me.since}`}
          </p>
        </div>
      </Link>

      <section aria-labelledby="others-heading">
        <h2 id="others-heading" className="lifter-count" aria-live="polite">
          {needle
            ? isEmail && hashed?.email !== needle
              ? "Searching…"
              : `${plural(shown.length, "lifter")} found`
            : others.length === 0
              ? "No other lifters yet"
              : `${plural(others.length, "other lifter")}`}
        </h2>
        {needle && shown.length === 0 && !(isEmail && hashed?.email !== needle) && (
          <p className="lifter-empty">
            {isEmail
              ? "No lifter with that email. Emails only match in full."
              : "Try a first name, or a month and year like Dec 2026."}
          </p>
        )}
        {shown.length > 0 && (
          <ul className="lifter-grid">
            {shown.map((lifter) => (
              <li key={lifter.id}>
                <Link href={`/users/${lifter.id}`} className="lifter-card">
                  <Avatar src={lifter.profilePicture} size={56} />
                  <span className="lifter-name">{lifter.name}</span>
                  <span className="lifter-meta">{plural(lifter.workouts, "workout")}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
