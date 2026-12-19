import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Brand } from "@/components/ui/brand";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { XIcon } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { WakeApi } from "@/components/ui/wake-api";
import { getCurrentUserId, safeNextPath } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to PB-Tracker with your Google account to open your workout log.",
  robots: { index: false, follow: true },
};

/**
 * Things PB Tracker never does. These are promises: keep them true, and
 * revisit this list if analytics, ads or new Google permissions are ever added.
 */
const NEVER = ["See your password", "Read your Gmail or Drive", "Look at your contacts", "Show you ads", "Track you", "Sell your data"];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : undefined);

  if ((await getCurrentUserId()) !== null) redirect(next);

  const opensSharedWorkout = /^\/workouts\/\d+$/.test(next);

  return (
    <>
      <WakeApi />
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Brand />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className="wrap auth">
        <div className="auth-card sheet">
          <p className="eyebrow">{opensSharedWorkout ? "Shared workout" : "Welcome"}</p>
          <h1 className="auth-title">
            {opensSharedWorkout ? "One tap and it opens." : "Your log is one tap away."}
          </h1>

          {/* The one thing to do on this page, so it comes first and stands out. */}
          <div className="auth-stage">
            <GoogleSignIn next={next} />
            <p className="auth-stage-note">New here? The same button creates your account.</p>
          </div>

          <div className="auth-never">
            <h2>We never</h2>
            <ul>
              {NEVER.map((item) => (
                <li key={item}>
                  <XIcon />
                  {item}
                </li>
              ))}
            </ul>
            <p className="auth-visible">
              Other lifters see your name and photo, and new workouts are shared with a link by default. Your
              email stays private, and you can make any workout private.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
