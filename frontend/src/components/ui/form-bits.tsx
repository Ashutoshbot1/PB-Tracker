"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { idleState, type ActionState } from "@/lib/types";

type FormAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * Submits a form to a server action without React's automatic form reset,
 * so what the user typed stays in place when the server rejects it.
 *
 * A field's error shows under that field until the user edits it: pass
 * `onChange` to the <form> and typing in a field clears its error. When a
 * save comes back with field errors, the first bad field scrolls into view,
 * takes focus and flashes.
 */
export function useFormSubmit(action: FormAction, onSuccess?: () => void) {
  const [result, dispatch, pending] = useActionState(async (prev: ActionState, formData: FormData) => {
    const next = await action(prev, formData);
    if (next.ok) onSuccess?.();
    return next;
  }, idleState);
  const [edited, setEdited] = useState<{ of: ActionState; fields: string[] }>({ of: result, fields: [] });
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!result.fieldErrors) return;
    flagFirstInvalid(formRef.current);
  }, [result]);
  const fields = edited.of === result ? edited.fields : [];

  const state: ActionState = result.fieldErrors
    ? {
        ...result,
        fieldErrors: Object.fromEntries(Object.entries(result.fieldErrors).filter(([name]) => !fields.includes(name))),
      }
    : result;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    formRef.current = event.currentTarget;
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  }

  function onChange(event: ChangeEvent<HTMLFormElement>) {
    // A field without a form name of its own can say which one it edits.
    const target = event.target as { name?: unknown; dataset?: DOMStringMap };
    const name = target.dataset?.field ?? target.name;
    if (typeof name === "string" && result.fieldErrors?.[name] && !fields.includes(name)) {
      setEdited({ of: result, fields: [...fields, name] });
    }
  }

  return { state, onSubmit, onChange, pending };
}

/** Scrolls to the form's first rejected field, focuses it and flashes its box. */
function flagFirstInvalid(form: HTMLFormElement | null) {
  const field = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!field) return;
  const box = field.closest<HTMLElement>(".wsheet-row, .field, .nset-editor") ?? field;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  field.focus({ preventScroll: true });
  box.classList.remove("is-flagged");
  // Restart the animation if the same box was flagged before.
  void box.offsetWidth;
  box.classList.add("is-flagged");
  box.addEventListener("animationend", () => box.classList.remove("is-flagged"), { once: true });
  // Its message shakes too. Swapping between two animations restarts it.
  const message = box.querySelector<HTMLElement>(".field-error");
  if (message) {
    message.classList.remove("is-nudged");
    void message.offsetWidth;
    message.classList.add("is-nudged");
  }
}

/**
 * A button's label that turns into a spinner while `pending`. The label stays
 * in place but hidden, so the button keeps its size; screen readers hear
 * `pendingText` instead.
 */
export function BusyLabel({
  pending,
  pendingText = "Working",
  children,
}: {
  pending: boolean;
  pendingText?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <span className="busy-label" aria-hidden={pending || undefined}>
        {children}
      </span>
      {pending && (
        <>
          <span className="spinner" aria-hidden />
          <span className="sr-only">{pendingText}</span>
        </>
      )}
    </>
  );
}

/**
 * An error that belongs to no one field (the server is down, the item is
 * gone). Errors about a field show under that field instead, so this stays
 * quiet whenever the server named fields.
 */
export function FormError({ state }: { state: ActionState }) {
  if (state.ok || !state.message || state.fieldErrors) return null;
  return (
    <p className="form-error" role="alert">
      {state.message}
    </p>
  );
}

/** aria-invalid and aria-describedby for a field, pointing at its FieldError. */
export function fieldProps(state: ActionState, field: string, id: string) {
  const bad = Boolean(state.fieldErrors?.[field]);
  return {
    "aria-invalid": bad || undefined,
    "aria-describedby": bad ? `${id}-error` : undefined,
  } as const;
}

/** The message under a field that the server rejected; `id` matches fieldProps. */
export function FieldError({ state, field, id }: { state: ActionState; field: string; id: string }) {
  const message = state.fieldErrors?.[field];
  if (!message) return null;
  return (
    <p className="field-error" id={`${id}-error`} role="alert">
      {message}
    </p>
  );
}

/** Submit button for a plain `<form action>`: shows the spinner while it posts. */
export function FormStatusButton({
  children,
  className,
  pendingText,
}: {
  children: React.ReactNode;
  className: string;
  pendingText: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      aria-busy={pending || undefined}
      data-busy={pending || undefined}
    >
      <BusyLabel pending={pending} pendingText={pendingText}>
        {children}
      </BusyLabel>
    </button>
  );
}
