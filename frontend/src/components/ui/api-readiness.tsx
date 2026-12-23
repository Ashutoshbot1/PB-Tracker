"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from "react";

type Readiness = "checking" | "ready" | "unavailable";

const ReadinessContext = createContext<Readiness>("checking");
const MAX_CHECKS = 4;
const RETRY_DELAY_MS = 30_000;
const API_PAGE_PREFIXES = ["/login", "/home", "/account", "/workouts", "/users"];

export function useApiReadiness() {
  return useContext(ReadinessContext);
}

export function ApiReadiness({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const needsApi = API_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return needsApi ? <ApiReadinessGate>{children}</ApiReadinessGate> : children;
}

function ApiReadinessGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<Readiness>("checking");
  const [attempt, setAttempt] = useState(0);
  const [refreshing, startRefresh] = useTransition();

  useEffect(() => {
    const controller = new AbortController();
    let checks = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function check() {
      if (controller.signal.aborted) return;
      checks++;
      try {
        const response = await fetch("/api/readiness", {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(7_000),
          ]),
        });
        if (response.ok && (await response.json())?.ready === true) {
          if (controller.signal.aborted) return;
          // Server-rendered pages may have fetched their data before the API recovered.
          if (checks > 1 || attempt > 0) startRefresh(() => router.refresh());
          setStatus("ready");
          return;
        }
      } catch {
        // Retry while the API starts.
      }

      if (controller.signal.aborted) return;
      if (checks >= MAX_CHECKS) {
        setStatus("unavailable");
        return;
      }
      timer = setTimeout(check, RETRY_DELAY_MS);
    }

    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [attempt, router]);

  const visibleStatus = refreshing ? "checking" : status;
  return (
    <ReadinessContext.Provider value={visibleStatus}>
      {visibleStatus === "ready" ? children : (
        <main id="main" className="wrap api-readiness">
          {visibleStatus === "checking" ? (
            <div role="status">
              <div className="skeleton api-readiness-skeleton" aria-hidden="true" />
              <p>Connecting to PB Tracker...</p>
            </div>
          ) : (
            <>
              <p role="alert">PB Tracker is temporarily unavailable.</p>
              <button className="btn" type="button" onClick={() => {
                setStatus("checking");
                setAttempt((previous) => previous + 1);
              }}>Try again</button>
            </>
          )}
        </main>
      )}
    </ReadinessContext.Provider>
  );
}
