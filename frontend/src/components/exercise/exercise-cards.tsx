"use client";

import { useState } from "react";
import { addSet, deleteSet, reorderExercises, updateSet } from "@/app/actions/workouts";
import { kgValue } from "@/lib/format";
import { LIMITS } from "@/lib/form";
import type { Exercise, ExerciseSet } from "@/lib/types";
import type { VideoInfo } from "@/lib/video";
import { moveItem, useDragSort } from "@/hooks/use-drag-sort";
import { useLocalOrder } from "@/hooks/use-local-order";
import { useServerCall } from "@/hooks/use-server-call";
import { GripIcon, PencilIcon, PlusIcon } from "@/components/ui/icons";
import { VideosButton } from "@/components/video/exercise-videos";
import { ExerciseSheet } from "./exercise-sheet";
import { SetBars } from "./set-bars";
import { SetSheet } from "./set-sheet";

/** Heaviest set, most reps breaking ties. */
function topSet(sets: ExerciseSet[]): ExerciseSet | undefined {
  return [...sets].sort((a, b) => (b.weightKg ?? 0) - (a.weightKg ?? 0) || b.reps - a.reps)[0];
}

/**
 * The workout's exercises as cards. Every set is a row in its effort colour.
 * The owner taps a set to edit it, Add set to log the next one, and Edit for
 * the name, videos, order and delete; each opens a sheet. Cards and sets both
 * reorder by dragging.
 */
export function ExerciseCards({
  workoutId,
  exercises,
  videos,
  readOnly = false,
}: {
  workoutId: number;
  exercises: Exercise[];
  /** YouTube titles, keyed by link. */
  videos: Record<string, VideoInfo>;
  readOnly?: boolean;
}) {
  const [ordered, setOrder] = useLocalOrder(exercises);
  const { pending, error, run } = useServerCall();

  function commit(from: number, to: number) {
    if (from === to || to < 0 || to >= ordered.length) return;
    const ids = moveItem(ordered, from, to).map((e) => e.id);
    setOrder(ids);
    run(async () => {
      const result = await reorderExercises(workoutId, ids);
      if (!result.ok) setOrder(null);
      return result;
    });
  }

  // Drag a card by its heading with a mouse, or by its grip (phones) with a
  // firm hold. While one is dragged, every card folds down to its name and
  // top set so the whole list fits in view.
  const { drag, listRef, itemProps, offset } = useDragSort<HTMLOListElement, HTMLLIElement>({
    count: ordered.length,
    gap: 14, // .xcards gap
    disabled: readOnly || pending,
    pressKind: (t) =>
      t.closest(".xcard-grip") ? "grip" : t.closest(".xcard-head") && !t.closest("button, a") ? "press" : null,
    onDrop: commit,
  });

  return (
    <>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <ol
        ref={listRef}
        className="xcards"
        aria-label="Exercises"
        data-dragging={drag ? true : undefined}
        data-settling={drag?.settling || undefined}
        data-sortable={!readOnly && ordered.length > 1 ? true : undefined}
      >
        {ordered.map((exercise, index) => (
          <ExerciseCard
            key={exercise.id}
            workoutId={workoutId}
            exercise={exercise}
            videos={videos}
            readOnly={readOnly}
            canMoveUp={index > 0 && !pending}
            canMoveDown={index < ordered.length - 1 && !pending}
            onMove={(direction) => commit(index, index + direction)}
            offset={offset(index)}
            dragging={drag?.id === exercise.id}
            dragProps={itemProps(exercise.id, index)}
          />
        ))}
      </ol>
    </>
  );
}

type Editing = { kind: "set"; set: ExerciseSet; index: number } | { kind: "new-set" } | { kind: "exercise" } | null;

function ExerciseCard({
  workoutId,
  exercise,
  videos,
  readOnly,
  canMoveUp,
  canMoveDown,
  onMove,
  offset,
  dragging,
  dragProps,
}: {
  workoutId: number;
  exercise: Exercise;
  videos: Record<string, VideoInfo>;
  readOnly: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (direction: -1 | 1) => void;
  offset: number;
  dragging: boolean;
  dragProps: React.HTMLAttributes<HTMLLIElement>;
}) {
  const [editing, setEditing] = useState<Editing>(null);
  const close = () => setEditing(null);
  const sets = exercise.sets;
  const top = topSet(sets);

  return (
    <li
      className="xcard"
      data-dragging={dragging || undefined}
      style={offset ? { transform: `translateY(${offset}px)` } : undefined}
      {...dragProps}
    >
      <div className="xcard-head">
        <div className="xcard-heading">
          <h3 className="xcard-title">{exercise.title}</h3>
          <p className="xcard-sub">
            {top ? `Top set ${kgValue(top.weightKg)} × ${top.reps}` : "No sets yet"}
          </p>
        </div>
        <div className="xcard-tools">
          <VideosButton workoutId={workoutId} exercise={exercise} videos={videos} readOnly={readOnly} />
          {!readOnly && (
            <button
              type="button"
              className="xcard-edit"
              onClick={() => setEditing({ kind: "exercise" })}
              aria-label={`Edit ${exercise.title}`}
            >
              <PencilIcon />
              Edit
            </button>
          )}
          {!readOnly && (
            <span className="xcard-grip" aria-hidden>
              <GripIcon />
            </span>
          )}
        </div>
      </div>

      <div className="xcard-body">
        <div className="xcard-body-in">
          {sets.length > 0 && (
            <SetBars
              workoutId={workoutId}
              exercise={exercise}
              readOnly={readOnly}
              onEdit={(set, index) => setEditing({ kind: "set", set, index })}
            />
          )}

          {readOnly && sets.length === 0 && <p className="xcard-empty">No sets logged.</p>}

          {!readOnly && sets.length < LIMITS.maxSets && (
            <button type="button" className="xcard-add" onClick={() => setEditing({ kind: "new-set" })}>
              <PlusIcon />
              Add set
            </button>
          )}
        </div>
      </div>

      {editing?.kind === "set" && (
        <SetSheet
          key={editing.set.id}
          title={`Set ${editing.index + 1}`}
          initial={editing.set}
          action={updateSet.bind(null, workoutId, exercise.id, editing.set.id)}
          onDelete={() => deleteSet(workoutId, exercise.id, editing.set.id)}
          onClose={close}
        />
      )}
      {editing?.kind === "new-set" && (
        <SetSheet
          title={`Set ${sets.length + 1}`}
          initial={sets.at(-1)}
          action={addSet.bind(null, workoutId, exercise.id)}
          onClose={close}
        />
      )}
      {editing?.kind === "exercise" && (
        <ExerciseSheet
          workoutId={workoutId}
          exercise={exercise}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          onMove={onMove}
          onClose={close}
        />
      )}
    </li>
  );
}
