"use client";

import { useId } from "react";
import { deleteExercise, updateExercise } from "@/app/actions/workouts";
import { LIMITS } from "@/lib/form";
import type { Exercise } from "@/lib/types";
import { useServerCall } from "@/hooks/use-server-call";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { BusyLabel, FieldError, fieldProps, FormError, useFormSubmit } from "@/components/ui/form-bits";
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from "@/components/ui/icons";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { VideoLinksField } from "@/components/video/video-links-field";

export function ExerciseSheet({
  workoutId,
  exercise,
  canMoveUp,
  canMoveDown,
  onMove,
  onClose,
}: {
  workoutId: number;
  exercise: Exercise;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (direction: -1 | 1) => void;
  onClose: () => void;
}) {
  const sheet = useSheet(onClose);
  const { state, onSubmit, onChange, pending } = useFormSubmit(updateExercise.bind(null, workoutId, exercise.id), sheet.close);
  const remove = useServerCall();
  const id = useId();

  return (
    <Sheet
      sheet={sheet}
      id={id}
      title="Edit exercise"
      fullOnPhone
      focus='[name="title"]'
      onSubmit={onSubmit}
      onChange={onChange}
      footer={
        <>
          <ConfirmButton
            className="btn btn-danger"
            label={
              <>
                <TrashIcon />
                Delete
              </>
            }
            armedLabel="Tap again to delete"
            pending={remove.pending}
            onConfirm={() => remove.run(() => deleteExercise(workoutId, exercise.id), sheet.close)}
          />
          <button
            type="submit"
            className="btn btn-accent"
            disabled={pending || remove.pending}
            aria-busy={pending || undefined}
            data-busy={pending || undefined}
          >
            <BusyLabel pending={pending} pendingText="Saving">
              Save changes
            </BusyLabel>
          </button>
        </>
      }
    >
      <FormError state={state} />
      {remove.error && (
        <p className="form-error" role="alert">
          {remove.error}
        </p>
      )}

      <div className="wsheet-row">
        <label className="wsheet-label" htmlFor={`${id}-title`}>
          Name
        </label>
        <input
          id={`${id}-title`}
          name="title"
          className="wsheet-input wsheet-name"
          defaultValue={exercise.title}
          maxLength={LIMITS.title}
          required
          autoComplete="off"
          {...fieldProps(state, "title", `${id}-title`)}
        />
        <FieldError state={state} field="title" id={`${id}-title`} />
      </div>

      <VideoLinksField id={id} state={state} initial={exercise.videoUrls ?? []} />

      {(canMoveUp || canMoveDown) && (
        <div className="wsheet-row xmove">
          <span className="wsheet-label">Order</span>
          <div className="xmove-btns">
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              disabled={!canMoveUp}
              onClick={() => {
                onMove(-1);
                sheet.close();
              }}
            >
              <ArrowUpIcon />
              Move up
            </button>
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              disabled={!canMoveDown}
              onClick={() => {
                onMove(1);
                sheet.close();
              }}
            >
              <ArrowDownIcon />
              Move down
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
