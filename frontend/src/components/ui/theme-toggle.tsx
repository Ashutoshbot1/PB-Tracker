"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { THEME_COLOR, THEME_KEY, type Theme } from "@/lib/theme";

/** Re-render when the theme script or this switch changes data-theme on <html>. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.dataset.theme === "dark";

/**
 * A pill switch: sun on the left, moon on the right, and a knob that slides
 * to the active one. The knob's position comes from data-theme in CSS, so it
 * is right on first paint; React only keeps aria-checked in step.
 */
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => undefined);

  function toggle() {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode can block storage; the switch still works for this visit.
    }
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_COLOR[next]));
  }

  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" className="theme-toggle" onClick={toggle}>
      <span className="theme-knob" aria-hidden />
      <SunIcon className="theme-icon theme-icon-sun" />
      <MoonIcon className="theme-icon theme-icon-moon" />
    </button>
  );
}
