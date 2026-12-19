"use client";

import { useEffect, useState } from "react";
import { CheckIcon, ShareIcon, XIcon } from "@/components/ui/icons";

/** Chrome's install prompt, held until the user taps Install. */
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = "pbt_install_hint_closed_at";
/** Set once PB-Tracker is on the home screen: the card never shows again in this browser. */
const ADDED_KEY = "pbt_added_to_home";
const SNOOZE_MS = 24 * 60 * 60 * 1000;
const SHOW_AFTER_MS = 2000;

// Chrome may offer the prompt before this component mounts; keep it here.
let deferred: InstallPrompt | null = null;
const onPrompt = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallPrompt;
    onPrompt.forEach((fn) => fn());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    markAdded();
  });
}

type Kind = "ios" | "android";

function markAdded() {
  localStorage.setItem(ADDED_KEY, "1");
}

/** Running from the home screen, or added from this browser before. */
function isInstalled(): boolean {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) markAdded();
  return standalone || localStorage.getItem(ADDED_KEY) === "1";
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function snoozed(): boolean {
  const at = Number(localStorage.getItem(DISMISSED_KEY));
  return Number.isFinite(at) && at > 0 && Date.now() - at < SNOOZE_MS;
}

/**
 * On phones, a small card on signed-in pages suggesting PB-Tracker be added to
 * the home screen. Where the browser offers it (Chrome, Edge, Samsung Internet)
 * the button adds it in one tap; where it does not (Firefox), the card stays
 * away. iPhone browsers offer no such button, so there it shows the Share →
 * Add to Home Screen steps. Closing it hides it for 24 hours. It never shows
 * once the app runs from the home screen.
 * `?install-hint=ios|android` shows it anyway, to preview it on a computer.
 */
export function InstallHint() {
  const [kind, setKind] = useState<Kind | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const preview = new URLSearchParams(location.search).get("install-hint");
    const timer = window.setTimeout(() => {
      if (preview === "ios" || preview === "android") return setKind(preview);
      const phone = window.matchMedia("(pointer: coarse) and (max-width: 899px)").matches;
      if (!phone || isInstalled() || snoozed()) return;
      if (isIos()) return setKind("ios");
      // Only offer a button that works: wait for the browser's own prompt.
      if (deferred) return setKind("android");
      onPrompt.add(offered);
    }, SHOW_AFTER_MS);
    const offered = () => setKind("android");
    const installed = () => setKind(null);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.clearTimeout(timer);
      onPrompt.delete(offered);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (!kind) return null;

  function close() {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    setLeaving(true);
    window.setTimeout(() => setKind(null), 200);
  }

  /** iPhone gives no sign that it was added, so the user tells us. */
  function added() {
    markAdded();
    setLeaving(true);
    window.setTimeout(() => setKind(null), 200);
  }

  async function install() {
    const prompt = deferred;
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    deferred = null;
    if (outcome === "accepted") {
      markAdded();
      setKind(null);
    }
    else close();
  }

  return (
    <aside className="install-hint" data-leaving={leaving || undefined} aria-labelledby="install-hint-title">
      <div className="install-hint-head">
        {/* A 180px PNG the app already serves as its iPhone icon; nothing to optimise. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="install-hint-icon" src="/apple-icon" alt="" width={48} height={48} />
        <p className="install-hint-title" id="install-hint-title">
          PB-Tracker on your home screen
        </p>
        <button type="button" className="install-hint-close" onClick={close} aria-label="Not now">
          <XIcon />
        </button>
      </div>
      <ul className="install-hint-points">
        <li className="is-yes">
          <CheckIcon aria-label="Yes" />
          Opens full screen, one tap away at the gym
        </li>
        <li className="is-yes">
          <CheckIcon aria-label="Yes" />
          The same website, working like an app
        </li>
        <li className="is-yes">
          <CheckIcon aria-label="Yes" />
          Safe: a built-in feature of Chrome and Safari
        </li>
        <li className="is-no">
          <XIcon aria-label="No" />
          No download, no APK
        </li>
        <li className="is-no">
          <XIcon aria-label="No" />
          No app store, no extra storage
        </li>
      </ul>
      <div className="install-hint-foot">
        {kind === "ios" ? (
          <>
            <p className="install-hint-steps">
              Tap <ShareIcon className="install-hint-share" aria-label="Share" /> Share, then{" "}
              <strong>Add to Home Screen</strong>.
            </p>
            <button type="button" className="btn btn-quiet btn-sm install-hint-done" onClick={added}>
              I&apos;ve added it
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-accent btn-sm install-hint-cta" onClick={install}>
            Add to home screen
          </button>
        )}
      </div>
    </aside>
  );
}
