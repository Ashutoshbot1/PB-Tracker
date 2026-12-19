"use client";

import { useState } from "react";
import { deleteSet, reorderSets } from "@/app/actions/workouts";
import { effortLabel } from "@/lib/effort";
import { kgValue } from "@/lib/format";
import type { Exercise, ExerciseSet } from "@/lib/types";
import { moveItem, useDragSort } from "@/hooks/use-drag-sort";
import { useLocalOrder } from "@/hooks/use-local-order";
import { useServerCall } from "@/hooks/use-server-call";
import { ConfirmDelete } from "@/components/ui/confirm-delete";
import { GripIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";

/**
 * The sets as a table of bars: Weight | Reps | Effort | Action. The owner gets
 * edit, delete and a drag handle on every row; the handle also moves a set
 * with the arrow keys.
 */
export function SetBars({
  workoutId,
  exercise,
  readOnly,
  onEdit,
}: {
  workoutId: number;
  exercise: Exercise;
  readOnly: boolean;
  onEdit: (set: ExerciseSet, index: number) => void;
}) {
  const reorder = useServerCall();
  const [sets, setOrder] = useLocalOrder(exercise.sets);

  function commit(from: number, to: number) {
    if (from === to || to < 0 || to >= sets.length) return;
    const ids = moveItem(sets, from, to).map((s) => s.id);
    setOrder(ids);
    reorder.run(async () => {
      const result = await reorderSets(workoutId, exercise.id, ids);
      if (!result.ok) setOrder(null);
      return result;
    });
  }

  const { drag, listRef, itemProps, offset, wasDrag } = useDragSort<HTMLUListElement, HTMLLIElement>({
    count: sets.length,
    gap: 8, // .xbars gap
    disabled: readOnly || reorder.pending,
    pressKind: (t) => (t.closest(".xbar-grip") ? "grip" : t.closest(".xbar-acts") ? null : "press"),
    onDrop: commit,
  });

  const gripKeys = (i: number) => ({
    onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        commit(i, i + (e.key === "ArrowUp" ? -1 : 1));
      }
    },
  });

  return (
    <div className="xbars-wrap">
      <div className="xbars-head" data-actions={!readOnly || undefined} aria-hidden>
        <span className="xbars-head-m">Set</span>
        <span>Weight</span>
        <span>Reps</span>
        <span>Effort</span>
        {!readOnly && <span>Action</span>}
      </div>
      {reorder.error && (
        <p className="form-error" role="alert">
          {reorder.error}
        </p>
      )}
      <ul ref={listRef} className="xbars" aria-label={`${exercise.title} sets`} data-dragging={drag ? true : undefined}
        data-settling={drag?.settling || undefined}
      >
        {sets.map((set, i) => (
          <SetBar
            key={set.id}
            workoutId={workoutId}
            exerciseId={exercise.id}
            set={set}
            index={i}
            count={sets.length}
            readOnly={readOnly}
            offset={offset(i)}
            dragging={drag?.id === set.id}
            busy={reorder.pending}
            onEdit={() => {
              if (!wasDrag()) onEdit(set, i);
            }}
            rowEvents={itemProps(set.id, i)}
            gripKeys={gripKeys(i)}
          />
        ))}
      </ul>
    </div>
  );
}

function SetBar({
  workoutId,
  exerciseId,
  set,
  index,
  count,
  readOnly,
  offset,
  dragging,
  busy,
  onEdit,
  rowEvents,
  gripKeys,
}: {
  workoutId: number;
  exerciseId: number;
  set: ExerciseSet;
  index: number;
  count: number;
  readOnly: boolean;
  offset: number;
  dragging: boolean;
  busy: boolean;
  onEdit: () => void;
  rowEvents: React.HTMLAttributes<HTMLLIElement>;
  gripKeys: React.ButtonHTMLAttributes<HTMLButtonElement>;
}) {
  const [confirming, setConfirming] = useState(false);
  const label = `Set ${index + 1}: ${set.weightKg ? `${set.weightKg} kg` : "bodyweight"}, ${set.reps} reps, ${effortLabel(set.effort)}`;

  return (
    <li
      className="xbar"
      data-effort={set.effort}
      data-dragging={dragging || undefined}
      style={offset ? { transform: `translateY(${offset}px)` } : undefined}
      {...rowEvents}
    >
      <span className="xbar-fill" aria-hidden />
      {readOnly ? (
        <span className="sr-only">{label}</span>
      ) : (
        <button type="button" className="xbar-hit" aria-label={`${label}. Edit`} onClick={onEdit} />
      )}
      <div className="xbar-text">
        <span className="xbar-kg" aria-hidden>
          {kgValue(set.weightKg)}
          {set.weightKg ? <small> kg</small> : null}
        </span>
        <span className="xbar-reps" aria-hidden>
          × {set.reps}
        </span>
        <span className="xbar-effort" aria-hidden>
          <span className="xbar-dot" />
          {effortLabel(set.effort)}
        </span>
        {!readOnly && (
          <span className="xbar-acts">
            <button type="button" className="xbar-act is-edit" onClick={onEdit} aria-label={`Edit set ${index + 1}`}>
              <PencilIcon />
            </button>
            <button
              type="button"
              className="xbar-act xbar-del"
              onClick={() => setConfirming(true)}
              aria-label={`Delete set ${index + 1}`}
            >
              <TrashIcon />
            </button>
            <button
              type="button"
              className="xbar-act xbar-grip"
              disabled={busy || count < 2}
              aria-label={`Move set ${index + 1}. Drag, or use the arrow keys`}
              {...gripKeys}
            >
              <GripIcon />
            </button>
          </span>
        )}
      </div>
      {confirming && (
        <ConfirmDelete
          title={`Delete set ${index + 1}?`}
          summary={`${set.weightKg ? `${set.weightKg} kg` : "Bodyweight"} × ${set.reps} · ${effortLabel(set.effort)}`}
          hint="This set will be removed for good."
          onDelete={() => deleteSet(workoutId, exerciseId, set.id)}
          onClose={() => setConfirming(false)}
        />
      )}
    </li>
  );
}
