"use client";

import Link from "next/link";
import { useState } from "react";
import type { WorkoutListItem } from "@/lib/types";
import { weekdayName } from "@/lib/weekday";
import { ArrowRightIcon, CalendarIcon, LockIcon, PencilIcon, PlusIcon } from "@/components/ui/icons";
import { WorkoutSheet, type SheetFocus } from "@/components/workout/workout-sheet";


/**
 * A workout card: day and Edit on top, the name (two lines at most), the notes
 * (three lines at most) and View exercises at the bottom. Cards share rows
 * through CSS subgrid, so names, notes and buttons line up across a row.
 */
export function WorkoutCard({ workout, editable = false }: { workout: WorkoutListItem; editable?: boolean }) {
  const [editing, setEditing] = useState<SheetFocus | null>(null);
  const day = weekdayName(workout.day);
  const locked = !workout.isPublic;

  return (
    <article className="wcard">
      <div className="wcard-top">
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
        {editable && (
          <button
            type="button"
            className="wcard-edit"
            onClick={() => setEditing("title")}
            aria-label={`Edit ${workout.title}`}
          >
            <PencilIcon />
            Edit
          </button>
        )}
      </div>

      <h2 className="wcard-title" title={workout.title}>
        {workout.title}
      </h2>

      <div className="wcard-body">
        {workout.description ? (
          <p className="wcard-desc">{workout.description}</p>
        ) : (
          editable && (
            <button type="button" className="wcard-add" onClick={() => setEditing("description")}>
              <PlusIcon />
              Add description
            </button>
          )
        )}
      </div>

      <div className="wcard-foot">
        <Link
          href={`/workouts/${workout.id}`}
          className={`btn btn-accent wcard-cta${locked ? " is-locked" : ""}`}
          aria-label={`View exercises in ${workout.title}${locked ? " (private)" : ""}`}
        >
          {locked && <LockIcon />}
          View exercises
          {!locked && <ArrowRightIcon />}
        </Link>
      </div>

      {editing && <WorkoutSheet workout={workout} focus={editing} onClose={() => setEditing(null)} />}
    </article>
  );
}
