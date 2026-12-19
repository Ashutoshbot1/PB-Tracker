import type { Metadata } from "next";
import { PlusIcon } from "@/components/ui/icons";
import { WorkoutCard } from "@/components/workout/workout-card";
import { NewWorkoutButton } from "@/components/workout/workout-sheet";
import { getWorkouts, requireUserId } from "@/lib/data";
import { plural } from "@/lib/format";
import { compareByWeekday } from "@/lib/weekday";

export const metadata: Metadata = {
  title: "My workouts",
};

export default async function WorkoutsPage() {
  await requireUserId("/workouts");
  const workouts = (await getWorkouts()).toSorted(compareByWeekday);

  return (
    <div className="stack" style={{ ["--stack" as string]: "40px" }}>
      <div className="wl-head">
        <div>
          <h1 className="page-title">Workouts</h1>
          {workouts.length > 0 && <p className="wl-count">Total {plural(workouts.length, "workout")}</p>}
        </div>
        {workouts.length > 0 && (
          <NewWorkoutButton className="btn btn-accent wl-new">
            <PlusIcon />
            New workout
          </NewWorkoutButton>
        )}
      </div>

      {workouts.length === 0 ? (
        <div className="empty">
          <h2>Your log is empty</h2>
          <p>Start with today&apos;s session. Give it a name like Legs or Push, then add your exercises as you go.</p>
          <NewWorkoutButton className="btn btn-accent btn-lg">
            <PlusIcon />
            Log your first workout
          </NewWorkoutButton>
        </div>
      ) : (
        <ul className="wcard-grid" aria-label="Workouts">
          {workouts.map((workout) => (
            <li key={workout.id}>
              <WorkoutCard workout={workout} editable />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
