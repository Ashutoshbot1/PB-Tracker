"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { deleteWorkout, setWorkoutSharing } from "@/app/actions/workouts";
import type { Workout } from "@/lib/types";
import { weekdayName } from "@/lib/weekday";
import { ConfirmDelete } from "@/components/ui/confirm-delete";
import { CalendarIcon, ChevronLeftIcon, PencilIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { WorkoutSheet, type SheetFocus } from "@/components/workout/workout-sheet";

/**
 * Top of a workout page. For the owner: back link with Edit (blue) and
 * Delete (red) beside it, then the day with a Public/Private switch, the
 * name and the description. Delete asks first, then goes back to the list.
 */
export function WorkoutHeader({
  workout,
  editable = false,
}: {
  workout: Pick<Workout, "id" | "title" | "description" | "day" | "isPublic">;
  editable?: boolean;
}) {
  const [editing, setEditing] = useState<SheetFocus | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const day = weekdayName(workout.day);

  return (
    <header className="whead">
      {editable && (
        <div className="whead-nav">
          <Link href="/workouts" className="back-link">
            <ChevronLeftIcon />
            Workouts
          </Link>
          <div className="whead-acts">
            <button type="button" className="whead-btn is-edit" onClick={() => setEditing("title")}>
              <PencilIcon />
              Edit
            </button>
            <button type="button" className="whead-btn is-danger" onClick={() => setConfirmingDelete(true)}>
              <TrashIcon />
              Delete
            </button>
          </div>
        </div>
      )}

      <div className="whead-top">
        {day ? (
          <span className="wcard-day">
            <CalendarIcon />
            {day}
          </span>
        ) : editable ? (
          <button type="button" className="wcard-add wcard-add-day" onClick={() => setEditing("day")}>
            <PlusIcon />
            Add day
          </button>
        ) : (
          <span className="wcard-day wcard-day-any">
            <CalendarIcon />
            Any day
          </span>
        )}
        {editable && <ShareSwitch workoutId={workout.id} isPublic={workout.isPublic} />}
      </div>

      <h1 className="whead-title">{workout.title}</h1>

      {workout.description ? (
        <p className="whead-desc">{workout.description}</p>
      ) : (
        editable && (
          <button type="button" className="wcard-add whead-add-desc" onClick={() => setEditing("description")}>
            <PlusIcon />
            Add description
          </button>
        )
      )}

      {confirmingDelete && (
        <ConfirmDelete
          title="Delete this workout?"
          summary={workout.title}
          hint="Its exercises, sets and videos go with it, for good."
          onDelete={() => deleteWorkout(workout.id)}
          onClose={() => setConfirmingDelete(false)}
        />
      )}
      {editing && <WorkoutSheet workout={workout} focus={editing} onClose={() => setEditing(null)} />}
    </header>
  );
}

/** Public/Private switch; saves as soon as it is flipped. */
function ShareSwitch({ workoutId, isPublic }: { workoutId: number; isPublic: boolean }) {
  const [shown, setShown] = useOptimistic(isPublic);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function flip() {
    const next = !shown;
    setError(null);
    startTransition(async () => {
      setShown(next);
      const result = await setWorkoutSharing(workoutId, next);
      if (!result.ok) setError(result.message ?? "Couldn't change sharing. Try again.");
    });
  }

  return (
    <div className="whead-share">
      <span className="whead-share-label" id={`share-${workoutId}`}>
        {shown ? "Public" : "Private"}
      </span>
      <button
        type="button"
        role="switch"
        className="switch"
        aria-checked={shown}
        aria-labelledby={`share-${workoutId}`}
        aria-busy={pending || undefined}
        onClick={flip}
      />
      {error && (
        <p className="form-error whead-share-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
