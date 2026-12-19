"use client";

import { useState } from "react";
import { createWorkout, deleteWorkout, updateWorkoutDetails } from "@/app/actions/workouts";
import { LIMITS } from "@/lib/form";
import type { Workout } from "@/lib/types";
import { WEEKDAYS, weekdayName, type Weekday } from "@/lib/weekday";
import { BusyLabel, FieldError, fieldProps, FormError, useFormSubmit } from "@/components/ui/form-bits";
import { PlusIcon, TrashIcon } from "@/components/ui/icons";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { useServerCall } from "@/hooks/use-server-call";
import { ConfirmButton } from "@/components/ui/confirm-button";

export type SheetFocus = "title" | "day" | "description";

/**
 * Add or edit a workout in one sheet: a centred dialog on wide screens, full
 * screen on phones. Without `workout` it creates one (Cancel at the
 * bottom); with it, it edits that workout (Delete at the bottom).
 */
export function WorkoutSheet({
  workout,
  focus = "title",
  onClose,
}: {
  workout?: Pick<Workout, "id" | "title" | "description" | "day" | "isPublic">;
  focus?: SheetFocus;
  onClose: () => void;
}) {
  const isEdit = Boolean(workout);
  const [day, setDay] = useState<Weekday | null>(workout?.day ?? null);
  const [shared, setShared] = useState(workout?.isPublic ?? true);
  const sheet = useSheet(onClose);
  const { close } = sheet;
  const { state, onSubmit, onChange, pending } = useFormSubmit(
    workout ? updateWorkoutDetails.bind(null, workout.id, Boolean(workout.description)) : createWorkout,
    isEdit ? close : undefined,
  );
  const remove = useServerCall();
  const id = workout ? `wedit-${workout.id}` : "wnew";

  const footer = (
    <>
      {workout ? (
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
          onConfirm={() => remove.run(() => deleteWorkout(workout.id))}
        />
      ) : (
        <button type="button" className="btn btn-quiet" onClick={close}>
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
        <BusyLabel pending={pending} pendingText={isEdit ? "Saving" : "Creating"}>
          {isEdit ? (
            "Save changes"
          ) : (
            <>
              <PlusIcon />
              Create workout
            </>
          )}
        </BusyLabel>
      </button>
    </>
  );

  return (
    <Sheet
      sheet={sheet}
      id={id}
      title={isEdit ? "Edit workout" : "Add workout"}
      focus={focus === "day" ? '.wsheet-day[aria-checked="true"], .wsheet-day' : `[name="${focus}"]`}
      onSubmit={onSubmit}
      onChange={onChange}
      footer={footer}
      fullOnPhone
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
          defaultValue={workout?.title ?? ""}
          placeholder={isEdit ? undefined : "Legs workout"}
          maxLength={LIMITS.title}
          required
          autoComplete="off"
          autoCapitalize="words"
          {...fieldProps(state, "title", `${id}-title`)}
        />
        <FieldError state={state} field="title" id={`${id}-title`} />
      </div>

      <div className="wsheet-row">
        <span className="wsheet-label" id={`${id}-day-label`}>
          Day
        </span>
        <div
          className="wsheet-days"
          role="radiogroup"
          aria-labelledby={`${id}-day-label`}
          {...fieldProps(state, "day", `${id}-day`)}
        >
          {WEEKDAYS.map((d) => (
            <button
              key={d.value}
              type="button"
              role="radio"
              aria-checked={day === d.value}
              aria-label={d.long}
              className="wsheet-day"
              onClick={() => setDay(day === d.value ? null : d.value)}
            >
              <span className="wsheet-day-letter" aria-hidden>
                {d.short.slice(0, 1)}
              </span>
              <span className="wsheet-day-dot" aria-hidden />
            </button>
          ))}
        </div>
        <input type="hidden" name="day" value={day ?? ""} />
        <p className="wsheet-hint">
          {day ? `${weekdayName(day)}. Tap again to clear.` : "Any day. Tap one to plan it."}
        </p>
        <FieldError state={state} field="day" id={`${id}-day`} />
      </div>

      <div className="wsheet-row">
        <label className="wsheet-label" htmlFor={`${id}-description`}>
          Description
        </label>
        <textarea
          id={`${id}-description`}
          name="description"
          className="wsheet-input"
          defaultValue={workout?.description ?? ""}
          placeholder="What's this workout for?"
          maxLength={LIMITS.description}
          rows={3}
          {...fieldProps(state, "description", `${id}-description`)}
        />
        <FieldError state={state} field="description" id={`${id}-description`} />
      </div>

      <div className="wsheet-row wsheet-share">
          <span>
            <span className="wsheet-share-title" id={`${id}-share`}>
              Share with friends
            </span>
            <span className="wsheet-hint">
              {shared ? "Lifters who sign in can see it." : "Only you can see it."}
            </span>
          </span>
          <button
            type="button"
            role="switch"
            className="switch"
            aria-checked={shared}
            aria-labelledby={`${id}-share`}
            onClick={() => setShared((on) => !on)}
          />
          {isEdit ? (
            <input type="hidden" name="sharing" value={shared ? "on" : "off"} />
          ) : (
            shared && <input type="hidden" name="isPublic" value="on" />
          )}
        </div>
    </Sheet>
  );
}

/** "New workout" button that opens the add sheet. */
export function NewWorkoutButton({ className, children }: { className: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <WorkoutSheet onClose={() => setOpen(false)} />}
    </>
  );
}
