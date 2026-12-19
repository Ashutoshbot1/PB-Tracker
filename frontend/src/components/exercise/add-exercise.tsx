"use client";

import { useEffect, useId, useState } from "react";
import { addExercise } from "@/app/actions/workouts";
import { effortLabel } from "@/lib/effort";
import { LIMITS } from "@/lib/form";
import type { Effort } from "@/lib/types";
import { BusyLabel, FieldError, fieldProps, FormError, useFormSubmit } from "@/components/ui/form-bits";
import { VideoLinksField } from "@/components/video/video-links-field";
import { PlusIcon, XIcon } from "@/components/ui/icons";
import { BigStepper, EffortSeg, stepValue, WEIGHT_STEP, weightLabel } from "@/components/exercise/set-inputs";
import { Sheet, useSheet } from "@/components/ui/sheet";

type Draft = { weight: string; reps: string; effort: Effort };
type DraftSet = Draft & { key: number };


const START: Draft = { weight: "20", reps: "10", effort: "medium" };

/**
 * "Add exercise" button (docked at the bottom on phones) that opens the sheet.
 * `openOnLoad` opens it straight away, for a workout that was just added.
 */
export function AddExercise({ workoutId, openOnLoad = false }: { workoutId: number; openOnLoad?: boolean }) {
  const [open, setOpen] = useState(openOnLoad);

  // Drop ?add=exercise from the address, so a reload or Back does not open it again.
  useEffect(() => {
    if (!openOnLoad) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("add");
    window.history.replaceState(window.history.state, "", url);
  }, [openOnLoad]);
  return (
    <>
      <div className="dock">
        <button type="button" className="btn btn-accent btn-lg" onClick={() => setOpen(true)}>
          <PlusIcon />
          Add exercise
        </button>
      </div>
      {open && <AddExerciseSheet workoutId={workoutId} onClose={() => setOpen(false)} />}
    </>
  );
}

/**
 * New exercise: a name, its sets and optional reference videos. Every set is saved
 * as it stands; there is nothing to confirm. One set is open with the big
 * steppers, the rest fold to a coloured row (tap to open). "Add another set"
 * copies the last one.
 */
function AddExerciseSheet({ workoutId, onClose }: { workoutId: number; onClose: () => void }) {
  const sheet = useSheet(onClose);
  const id = useId();
  const { state, onSubmit, onChange, pending } = useFormSubmit(addExercise.bind(null, workoutId), sheet.close);
  const [sets, setSets] = useState<DraftSet[]>([{ key: 0, ...START }]);
  const [nextKey, setNextKey] = useState(1);
  /** The set shown open for changes; the others fold to one coloured row. */
  const [openKey, setOpenKey] = useState(0);
  const full = sets.length >= LIMITS.maxSets;

  function update(key: number, change: Partial<Draft>) {
    setSets((rows) => rows.map((row) => (row.key === key ? { ...row, ...change } : row)));
  }

  function addAnother() {
    if (full) return;
    const last = sets.at(-1) ?? { key: -1, ...START };
    setSets((rows) => [...rows, { ...last, key: nextKey }]);
    setOpenKey(nextKey);
    setNextKey((k) => k + 1);
  }

  function remove(key: number) {
    const index = sets.findIndex((row) => row.key === key);
    const rest = sets.filter((row) => row.key !== key);
    setSets(rest);
    if (openKey === key) setOpenKey(rest[Math.max(0, index - 1)]?.key ?? -1);
  }

  return (
    <Sheet
      sheet={sheet}
      id={id}
      title="Add exercise"
      fullOnPhone
      focus='[name="title"]'
      onSubmit={onSubmit}
      onChange={onChange}
      footer={
        <>
          <button type="button" className="btn btn-quiet" onClick={sheet.close}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-accent"
            disabled={pending}
            aria-busy={pending || undefined}
            data-busy={pending || undefined}
          >
            <BusyLabel pending={pending} pendingText="Saving">
              Save · {sets.length} {sets.length === 1 ? "set" : "sets"}
            </BusyLabel>
          </button>
        </>
      }
    >
      <FormError state={state} />

      <div className="wsheet-row">
        <label className="wsheet-label" htmlFor={`${id}-title`}>
          Name
        </label>
        <input
          id={`${id}-title`}
          name="title"
          className="wsheet-input wsheet-name"
          placeholder="Back squat"
          maxLength={LIMITS.title}
          autoComplete="off"
          autoCapitalize="words"
          required
          {...fieldProps(state, "title", `${id}-title`)}
        />
        <FieldError state={state} field="title" id={`${id}-title`} />
      </div>

      <div className="wsheet-row">
        <span className="wsheet-label">Sets</span>
        <ol className="nset-list" aria-label="Sets">
          {sets.map((row, index) =>
            row.key === openKey ? (
              <li key={row.key} className="nset-editor">
                <div className="nset-editor-head">
                  <span className="nset-editor-title" id={`${id}-set-${row.key}`}>
                    Set {index + 1}
                  </span>
                  {sets.length > 1 && (
                    <button
                      type="button"
                      className="xbar-act"
                      onClick={() => remove(row.key)}
                      aria-label={`Remove set ${index + 1}`}
                    >
                      <XIcon />
                    </button>
                  )}
                </div>
                <BigStepper
                  label={`Set ${index + 1} weight in kg`}
                  unit="kg"
                  value={row.weight}
                  inputMode="decimal"
                  onChange={(weight) => update(row.key, { weight })}
                  onStep={(dir) => update(row.key, { weight: stepValue(row.weight, dir * WEIGHT_STEP, 0) })}
                />
                <BigStepper
                  label={`Set ${index + 1} reps`}
                  unit="reps"
                  value={row.reps}
                  inputMode="numeric"
                  onChange={(reps) => update(row.key, { reps })}
                  onStep={(dir) => update(row.key, { reps: stepValue(row.reps, dir, 1) })}
                />
                <EffortSeg
                  value={row.effort}
                  onChange={(effort) => update(row.key, { effort })}
                  labelledBy={`${id}-set-${row.key}`}
                />
              </li>
            ) : (
              <li key={row.key} className="xbar nset" data-effort={row.effort}>
                <span className="xbar-fill" aria-hidden />
                <button
                  type="button"
                  className="xbar-hit"
                  onClick={() => setOpenKey(row.key)}
                  aria-label={`Set ${index + 1}: ${weightLabel(row.weight)} × ${row.reps}, ${effortLabel(row.effort)}. Change`}
                />
                <div className="nset-text">
                  <span className="nset-no" aria-hidden>
                    {index + 1}
                  </span>
                  <span className="xbar-kg" aria-hidden>
                    {weightLabel(row.weight)}
                  </span>
                  <span className="xbar-reps" aria-hidden>
                    × {row.reps}
                  </span>
                  <span className="xbar-effort" aria-hidden>
                    <span className="xbar-dot" />
                    {effortLabel(row.effort)}
                  </span>
                  <button
                    type="button"
                    className="xbar-act"
                    onClick={() => remove(row.key)}
                    aria-label={`Remove set ${index + 1}`}
                  >
                    <XIcon />
                  </button>
                </div>
              </li>
            ),
          )}
        </ol>
        {!full && (
          <button type="button" className="xcard-add nset-add" onClick={addAnother}>
            <PlusIcon />
            Add another set
          </button>
        )}
        <FieldError state={state} field="sets" id={`${id}-sets`} />
      </div>

      {sets.map((row) => (
        <span key={row.key} hidden>
          <input type="hidden" name="weight" value={row.weight} />
          <input type="hidden" name="reps" value={row.reps} />
          <input type="hidden" name="effort" value={row.effort} />
        </span>
      ))}

      <VideoLinksField id={id} state={state} />
    </Sheet>
  );
}
