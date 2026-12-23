"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from "react";
import { Brand } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { WarmUpReps } from "@/components/ui/warm-up-reps";

type Readiness = "checking" | "ready" | "unavailable";

const ReadinessContext = createContext<{ status: Readiness; retry: () => void }>({
  status: "checking",
  retry: () => {},
});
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
  return needsApi ? (
    <ApiReadinessGate inline={pathname === "/login"}>{children}</ApiReadinessGate>
  ) : children;
}

function ApiReadinessGate({ children, inline }: { children: ReactNode; inline: boolean }) {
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
  function retry() {
    setStatus("checking");
    setAttempt((previous) => previous + 1);
  }

  return (
    <ReadinessContext.Provider value={{ status: visibleStatus, retry }}>
      {inline || visibleStatus === "ready" ? children : (
        <>
          <header className="topbar">
            <div className="wrap topbar-inner">
              <Brand />
              <ThemeToggle />
            </div>
          </header>
          <main id="main" className="wrap api-readiness">
            {visibleStatus === "checking" ? (
              <>
                <p className="eyebrow" role="status">Connecting to PB Tracker&hellip;</p>
                <WarmUpReps />
                <div className="api-readiness-preview" aria-hidden="true">
                  <div className="skeleton api-readiness-title" />
                  <div className="skeleton api-readiness-summary" />
                  <div className="api-readiness-rows">
                    {[0, 1, 2].map((row) => (
                      <div className="api-readiness-row" key={row}>
                        <div className="skeleton api-readiness-row-mark" />
                        <div className="api-readiness-row-copy">
                          <div className="skeleton" />
                          <div className="skeleton" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <p role="alert">PB Tracker is temporarily unavailable.</p>
                <button className="btn btn-primary" type="button" onClick={retry}>Try again</button>
              </>
            )}
          </main>
        </>
      )}
    </ReadinessContext.Provider>
  );
}
