import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { FormStatusButton } from "@/components/ui/form-bits";
import { AppHeader } from "@/components/layout/app-header";
import { Avatar } from "@/components/ui/avatar";
import { ChevronRightIcon } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getCurrentUser, getUserStats, loginPath } from "@/lib/data";
import { formatMonthYear, formatVolume, plural } from "@/lib/format";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const me = await getCurrentUser();
  if (!me) redirect(loginPath("/account"));
  const stats = await getUserStats();

  const name = me.name?.trim() || "Your account";
  const since = formatMonthYear(me.createdAt);

  return (
    <>
      <AppHeader />
      <main id="main" className="wrap page account">
        <section className="account-profile" aria-labelledby="account-name">
          <Avatar src={me.profilePicture} size={64} />
          <div>
            <h1 id="account-name">{name}</h1>
            {me.email && <p className="account-email">{me.email}</p>}
            <p className="account-via">Signed in with Google</p>
          </div>
        </section>

        {stats && (
          <section aria-label="Your totals">
            <dl className="account-stats">
              <div>
                <dt>workouts</dt>
                <dd>{stats.workouts}</dd>
              </div>
              <div>
                <dt>exercises</dt>
                <dd>{stats.exercises}</dd>
              </div>
              <div>
                <dt>sets</dt>
                <dd>{stats.sets}</dd>
              </div>
              <div>
                <dt>total volume</dt>
                <dd>{formatVolume(stats.volumeKg)}</dd>
              </div>
            </dl>
          </section>
        )}

        <section aria-label="Settings" className="account-list sheet">
          <div className="account-row">
            <span aria-hidden>Dark mode</span>
            <ThemeToggle />
          </div>
          {stats && (
            <Link href="/workouts" className="account-row">
              <span>Shared workouts</span>
              <span className="account-value">
                {stats.sharedWorkouts === 0 ? "None" : plural(stats.sharedWorkouts, "workout")}
                <ChevronRightIcon width={16} height={16} />
              </span>
            </Link>
          )}
          {since && (
            <div className="account-row">
              <span>Member since</span>
              <span className="account-value">{since}</span>
            </div>
          )}
        </section>

        <form action={signOut}>
          <FormStatusButton className="account-signout" pendingText="Signing out">
            Sign out
          </FormStatusButton>
        </form>
      </main>
    </>
  );
}
