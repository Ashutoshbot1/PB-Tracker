import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { Avatar } from "@/components/ui/avatar";
import { ChevronLeftIcon } from "@/components/ui/icons";
import { WorkoutCard } from "@/components/workout/workout-card";
import { getCurrentUserId, getLifter, parseId } from "@/lib/data";
import { formatMonthYear, plural } from "@/lib/format";
import { compareByWeekday } from "@/lib/weekday";

async function load(rawId: string) {
  const id = parseId(rawId);
  if (id === null) notFound();
  return { id, ...(await getLifter(id)) };
}

export async function generateMetadata({ params }: PageProps<"/users/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { user } = await load(id);
  return {
    title: `${user.name?.trim() || "Lifter"}'s workouts`,
    robots: { index: false, follow: false },
  };
}

export default async function LifterPage({ params }: PageProps<"/users/[id]">) {
  const { id: rawId } = await params;
  const { id, user, workouts } = await load(rawId);
  // Your own card opens your full workout log instead.
  if ((await getCurrentUserId()) === id) redirect("/workouts");

  const name = user.name?.trim() || "Lifter";
  const since = formatMonthYear(user.createdAt);

  return (
    <>
      <AppHeader />
      <main id="main" className="wrap page lifter-page">
        <Link href="/home" className="back-link">
          <ChevronLeftIcon />
          Lifters
        </Link>

        <header className="lifter-head">
          <Avatar src={user.profilePicture} size={64} />
          <div>
            <h1>{name}</h1>
            <p className="lifter-meta">
              {plural(user.workouts, "workout")}
              {since && ` · since ${since}`}
            </p>
          </div>
        </header>

        <section aria-labelledby="shared-heading">
          <h2 id="shared-heading" className="lifter-count">
            {workouts.length === 0 ? "No shared workouts yet" : plural(workouts.length, "shared workout")}
          </h2>
          {workouts.length > 0 && (
            <ul className="wcard-grid" aria-label={`${name}'s shared workouts`}>
              {workouts.toSorted(compareByWeekday).map((workout) => (
                <li key={workout.id}>
                  <WorkoutCard workout={workout} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
