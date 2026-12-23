"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { signInWithGoogle } from "@/app/actions/auth";
import { useApiReadiness } from "@/components/ui/api-readiness";
import { WarmUpReps } from "@/components/ui/warm-up-reps";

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
  const { status, retry } = useApiReadiness();
  if (!CLIENT_ID || status === "ready") return <GoogleButton next={next} />;

  if (status === "unavailable") {
    return (
      <div className="gsi-readiness">
        <p className="form-error" role="alert">Sign-in is temporarily unavailable.</p>
        <button className="btn btn-primary" type="button" onClick={retry}>Try again</button>
      </div>
    );
  }

  return (
    <>
      <div className="gsi-readiness" role="status">
        <div className="skeleton gsi-placeholder" aria-hidden="true">
          <span />
          <span />
        </div>
        <p>Connecting to PB Tracker&hellip;</p>
      </div>
      <WarmUpReps />
    </>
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
