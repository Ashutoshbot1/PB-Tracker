import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon, EyeIcon } from "@/components/ui/icons";
import { AddExercise } from "@/components/exercise/add-exercise";
import { ExerciseCards } from "@/components/exercise/exercise-cards";
import { WorkoutHeader } from "@/components/workout/workout-header";
import { getWorkout, parseId, requireUserId } from "@/lib/data";
import { workoutTotals } from "@/lib/format";
import { getVideoInfos } from "@/lib/video-info";
import type { WorkoutDetail } from "@/lib/types";
import type { VideoInfo } from "@/lib/video";

async function load(rawId: string) {
  const id = parseId(rawId);
  if (id === null) notFound();
  const userId = await requireUserId(`/workouts/${id}`);
  const workout = await getWorkout(id);
  return { workout, isOwner: Number(workout.userId) === userId };
}

export async function generateMetadata({ params }: PageProps<"/workouts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { workout } = await load(id);
  return {
    title: workout.title,
    description: workout.description ?? `${workout.title} on PB-Tracker`,
    robots: { index: false, follow: false },
  };
}

export default async function WorkoutPage({ params, searchParams }: PageProps<"/workouts/[id]">) {
  const { id } = await params;
  // Set by "Add workout", so the new workout opens on its first exercise.
  const addExercise = (await searchParams).add === "exercise";
  const { workout, isOwner } = await load(id);
  const videos = await getVideoInfos(workout.exercises.flatMap((exercise) => exercise.videoUrls ?? []));

  return isOwner ? (
    <OwnerView workout={workout} videos={videos} addExercise={addExercise} />
  ) : (
    <SharedView workout={workout} videos={videos} />
  );
}

/** "Exercises" with the workout's totals on the right: 12 exercises · 27 sets. */
function ExercisesHead({ workout }: { workout: WorkoutDetail }) {
  const totals = workoutTotals(workout.exercises);
  return (
    <div className="xhead">
      <h2 id="exercises-title" className="section-title">
        Exercises
      </h2>
      {totals.exercises > 0 && (
        <p className="xhead-totals">
          <span>
            <b>{totals.exercises}</b> {totals.exercises === 1 ? "exercise" : "exercises"}
          </span>
          <span>
            <b>{totals.sets}</b> {totals.sets === 1 ? "set" : "sets"}
          </span>
        </p>
      )}
    </div>
  );
}

type ViewProps = { workout: WorkoutDetail; videos: Record<string, VideoInfo> };

function OwnerView({ workout, videos, addExercise }: ViewProps & { addExercise: boolean }) {
  const empty = workout.exercises.length === 0;

  return (
    <div className="stack" style={{ ["--stack" as string]: "20px" }}>
      <WorkoutHeader workout={workout} editable />

      <section aria-labelledby="exercises-title" className="stack" style={{ ["--stack" as string]: "22px" }}>
        <ExercisesHead workout={workout} />
        {empty ? (
          <p className="muted">No exercises yet. Add the first one below, with as many sets as you did.</p>
        ) : (
          <ExerciseCards workoutId={workout.id} exercises={workout.exercises} videos={videos} />
        )}
        <AddExercise workoutId={workout.id} openOnLoad={addExercise} />
      </section>
    </div>
  );
}

function SharedView({ workout, videos }: ViewProps) {
  return (
    <div className="stack" style={{ ["--stack" as string]: "20px" }}>
      <Link href={`/users/${workout.userId}`} className="back-link">
        <ChevronLeftIcon />
        Their workouts
      </Link>

      <p className="viewer-note">
        <EyeIcon />
        <span>A friend shared this workout with you. You can follow it set for set, but only they can change it.</span>
      </p>

      <WorkoutHeader workout={workout} />

      <section aria-labelledby="exercises-title" className="stack" style={{ ["--stack" as string]: "22px" }}>
        <ExercisesHead workout={workout} />
        {workout.exercises.length === 0 ? (
          <p className="muted">No exercises have been added yet.</p>
        ) : (
          <ExerciseCards workoutId={workout.id} exercises={workout.exercises} videos={videos} readOnly />
        )}
      </section>

      <Link href="/workouts" className="btn btn-quiet btn-block">
        Go to my workouts
      </Link>
    </div>
  );
}
