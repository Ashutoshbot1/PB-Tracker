"use client";

import { useEffect } from "react";

const WOKEN_KEY = "pbt_api_woken";

/**
 * Asks the server to wake the API once per browser tab, in the background.
 * Renders nothing and never shows an error.
 */
export function WakeApi() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(WOKEN_KEY)) return;
      sessionStorage.setItem(WOKEN_KEY, "1");
    } catch {
      // Storage can be blocked; waking once per page load is still fine.
    }
    fetch("/api/wake", { method: "POST", keepalive: true }).catch(() => {});
  }, []);

  return null;
}
