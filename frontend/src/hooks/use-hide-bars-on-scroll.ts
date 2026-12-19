"use client";

import { useEffect } from "react";

/** How long scrolling must pause before the bars come back. */
const SHOW_AFTER_MS = 800;

/** Near the top of the page the bars always stay. */
const KEEP_NEAR_TOP_PX = 60;

/**
 * Phones only: while the page scrolls, the top bar slides up and the tab bar
 * slides down; once scrolling stops for a moment they slide back. It sets
 * `data-bars="hidden"` on <html>; the CSS does the moving.
 */
export function useHideBarsOnScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const phone = window.matchMedia("(max-width: 899px)");
    let timer = 0;

    const show = () => {
      window.clearTimeout(timer);
      delete root.dataset.bars;
    };

    const onScroll = () => {
      if (!phone.matches || window.scrollY < KEEP_NEAR_TOP_PX) {
        show();
        return;
      }
      root.dataset.bars = "hidden";
      window.clearTimeout(timer);
      timer = window.setTimeout(show, SHOW_AFTER_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", show);
    return () => {
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", show);
      show();
    };
  }, []);
}
