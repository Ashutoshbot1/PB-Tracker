"use client";

import { useId, useState } from "react";
import type { ActionState, Effort, ExerciseSet } from "@/lib/types";
import { useServerCall } from "@/hooks/use-server-call";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { BusyLabel, FieldError, fieldProps, FormError, useFormSubmit } from "@/components/ui/form-bits";
import { TrashIcon } from "@/components/ui/icons";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { BigStepper, EffortSeg, stepValue, WEIGHT_STEP } from "@/components/exercise/set-inputs";

export function SetSheet({
  title,
  initial,
  action,
  onDelete,
  onClose,
}: {
  title: string;
  initial?: ExerciseSet;
  action: Parameters<typeof useFormSubmit>[0];
  onDelete?: () => Promise<ActionState>;
  onClose: () => void;
}) {
  const sheet = useSheet(onClose);
  const [weight, setWeight] = useState(initial?.weightKg ? String(initial.weightKg) : "0");
  const [reps, setReps] = useState(initial ? String(initial.reps) : "10");
  const [effort, setEffort] = useState<Effort>(initial?.effort ?? "medium");
  const { state, onSubmit, onChange, pending } = useFormSubmit(action, sheet.close);
  const remove = useServerCall();
  const id = useId();
  const isNew = !onDelete;

  return (
    <Sheet
      sheet={sheet}
      id={id}
      title={title}
      onSubmit={onSubmit}
      onChange={onChange}
      footer={
        <>
          {onDelete ? (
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
              onConfirm={() => remove.run(onDelete, sheet.close)}
            />
          ) : (
            <button type="button" className="btn btn-quiet" onClick={sheet.close}>
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn btn-accent"
            disabled={pending || remove.pending}
            aria-busy={pending || undefined}
            data-busy={pending || undefined}
          >
            <BusyLabel pending={pending} pendingText="Saving">
              {isNew ? "Add set" : "Save"}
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

      <div className="wsheet-row bigstep-row">
        <BigStepper
          label="Weight in kg"
          unit="kg"
          value={weight}
          inputMode="decimal"
          onChange={setWeight}
          onStep={(dir) => setWeight((w) => stepValue(w, dir * WEIGHT_STEP, 0))}
          {...fieldProps(state, "weight", `${id}-weight`)}
        />
        <FieldError state={state} field="weight" id={`${id}-weight`} />
        <BigStepper
          label="Reps"
          unit="reps"
          value={reps}
          inputMode="numeric"
          onChange={setReps}
          onStep={(dir) => setReps((r) => stepValue(r, dir, 1))}
          {...fieldProps(state, "reps", `${id}-reps`)}
        />
        <FieldError state={state} field="reps" id={`${id}-reps`} />
        <p className="wsheet-hint bigstep-hint">0 kg is bodyweight.</p>
      </div>

      <div className="wsheet-row">
        <span className="wsheet-label" id={`${id}-effort`}>
          How hard?
        </span>
        <EffortSeg value={effort} onChange={setEffort} labelledBy={`${id}-effort`} />
        <FieldError state={state} field="effort" id={`${id}-effort-field`} />
      </div>

      <input type="hidden" name="weight" value={weight} />
      <input type="hidden" name="reps" value={reps} />
      <input type="hidden" name="effort" value={effort} />
    </Sheet>
  );
}
