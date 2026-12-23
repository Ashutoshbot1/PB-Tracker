"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { signInWithGoogle } from "@/app/actions/auth";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize(config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        ux_mode?: "popup" | "redirect";
        auto_select?: boolean;
        cancel_on_tap_outside?: boolean;
        context?: "signin" | "signup" | "use";
        itp_support?: boolean;
        use_fedcm_for_button?: boolean;
      }): void;
      renderButton(
        parent: HTMLElement,
        options: {
          type?: "standard" | "icon";
          theme?: "outline" | "filled_blue" | "filled_black";
          size?: "large" | "medium" | "small";
          text?: "signin_with" | "signup_with" | "continue_with" | "signin";
          shape?: "rectangular" | "pill" | "circle" | "square";
          logo_alignment?: "left" | "center";
          width?: number;
        },
      ): void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleSignIn({ next }: { next: string }) {
  const [readiness, setReadiness] = useState<"checking" | "ready" | "unavailable">("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!CLIENT_ID) return;

    const controller = new AbortController();
    const deadline = Date.now() + 60_000;
    let timer: ReturnType<typeof setTimeout>;

    async function check() {
      try {
        const response = await fetch("/api/readiness", {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(Math.min(7_000, Math.max(1, deadline - Date.now()))),
          ]),
        });
        if (response.ok && (await response.json())?.ready === true) {
          if (!controller.signal.aborted) setReadiness("ready");
          return;
        }
      } catch {
        // Retry while the API starts.
      }

      if (controller.signal.aborted) return;
      const remaining = deadline - Date.now();
      if (remaining <= 0) setReadiness("unavailable");
      else timer = setTimeout(check, Math.min(2_000, remaining));
    }

    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [attempt]);

  if (!CLIENT_ID || readiness === "ready") return <GoogleButton next={next} />;

  if (readiness === "unavailable") {
    return (
      <>
        <p className="form-error" role="alert">Sign-in is temporarily unavailable.</p>
        <button className="btn" type="button" onClick={() => {
          setReadiness("checking");
          setAttempt((previous) => previous + 1);
        }}>Try again</button>
      </>
    );
  }

  return (
    <div role="status">
      <div className="skeleton gsi-skeleton" aria-hidden="true" />
      <p className="auth-stage-note">Getting sign-in ready…</p>
    </div>
  );
}

function GoogleButton({ next }: { next: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const renderButton = useCallback(() => {
    const google = window.google;
    if (!google || !slot.current || !CLIENT_ID) return;

    google.accounts.id.initialize({
      client_id: CLIENT_ID,
      ux_mode: "popup",
      context: "signin",
      itp_support: true,
      use_fedcm_for_button: true,
      callback: ({ credential }) => {
        if (!credential) {
          setError("Google sign-in was cancelled. Try again.");
          return;
        }
        setError(null);
        startTransition(async () => {
          const result = await signInWithGoogle(credential, next);
          // On success the action redirects and never returns.
          if (result?.error) setError(result.error);
        });
      },
    });

    // Full width of the card (Google caps it at 400px), pill shaped, large.
    // Black on the light theme, white on the dark one, so it is always the
    // highest-contrast thing on the page.
    const width = Math.min(Math.max(slot.current.offsetWidth, 220), 400);
    const dark = document.documentElement.dataset.theme === "dark";
    slot.current.replaceChildren();
    google.accounts.id.renderButton(slot.current, {
      type: "standard",
      theme: dark ? "outline" : "filled_black",
      size: "large",
      text: "continue_with",
      shape: "pill",
      logo_alignment: "center",
      width,
    });
  }, [next]);

  // Redraw the button when the visitor switches between light and dark.
  useEffect(() => {
    const observer = new MutationObserver(() => {
      if (window.google) renderButton();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [renderButton]);

  if (!CLIENT_ID) {
    return (
      <p className="form-error" role="alert" style={{ marginTop: 24 }}>
        Google sign-in isn&apos;t configured. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID.
      </p>
    );
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={renderButton}
        onError={() => setScriptFailed(true)}
      />
      <div ref={slot} className="gsi-slot" aria-busy={pending} hidden={pending} />
      {pending && (
        <p className="gsi-slot" role="status" style={{ alignItems: "center", fontWeight: 600 }}>
          Signing you in…
        </p>
      )}
      {scriptFailed && (
        <p className="form-error" role="alert" style={{ marginTop: 16 }}>
          Google sign-in didn&apos;t load. Check your connection or disable blockers for this site, then reload.
        </p>
      )}
      {error && (
        <p className="form-error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </p>
      )}
    </>
  );
}
