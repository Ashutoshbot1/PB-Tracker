"use client";

import { useEffect, useRef, useState } from "react";

export type SectionLink = { id: string; label: string };

/** How long the mobile bar waits after scrolling stops before it slides back. */
const SHOW_AFTER_MS = 900;

/**
 * Links to the sections of the landing page.
 * Desktop: sits in the middle of the header.
 * Mobile: a strip under the header that slides away while the page scrolls
 * and comes back once scrolling has stopped for a moment.
 */
export function SectionNav({ links }: { links: SectionLink[] }) {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (timer.current) clearTimeout(timer.current);
      // Near the top there is nothing to make room for, so keep it visible.
      if (window.scrollY < 24) {
        setHidden(false);
        return;
      }
      setHidden(true);
      timer.current = setTimeout(() => setHidden(false), SHOW_AFTER_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    // A section is current only when at least half of it is on screen, or, for
    // a section taller than the screen, when it fills at least half the screen.
    // If two qualify, the one showing more wins. Otherwise nothing is highlighted.
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      let best: { id: string; shown: number } | null = null;
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        const shown = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
        if (shown <= 0) continue;
        const halfVisible = shown >= r.height / 2 || shown >= vh / 2;
        if (halfVisible && (!best || shown > best.shown)) best = { id: el.id, shown };
      }
      setActive(best?.id ?? null);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [links]);

  return (
    <nav className="section-nav" aria-label="On this page" data-hidden={hidden || undefined}>
      <ul>
        {links.map((l) => (
          <li key={l.id}>
            <a href={`#${l.id}`} aria-current={active === l.id ? "location" : undefined}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
