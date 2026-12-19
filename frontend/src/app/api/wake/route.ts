import { after } from "next/server";

const API_URL = process.env.API_URL?.replace(/\/$/, "");

/** At most one wake-up call to the API per minute, however many visitors arrive. */
const WAKE_INTERVAL_MS = 60_000;

/** Render can take ~30-50s to start a sleeping service; give up after a minute. */
const WAKE_TIMEOUT_MS = 60_000;

let lastWakeAt = 0;

/**
 * Wakes the API (and, through its readiness check, the database) while a
 * visitor is still reading the landing or sign-in page, so signing in does not
 * wait for a cold start. Answers at once; the API call runs after the response.
 */
export function POST() {
  const now = Date.now();

  if (API_URL && now - lastWakeAt >= WAKE_INTERVAL_MS) {
    lastWakeAt = now;
    after(async () => {
      try {
        await fetch(`${API_URL}/health/ready`, {
          cache: "no-store",
          signal: AbortSignal.timeout(WAKE_TIMEOUT_MS),
        });
      } catch {
        // Nothing to do: the visitor's own requests will wake the API anyway.
      }
    });
  }

  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
