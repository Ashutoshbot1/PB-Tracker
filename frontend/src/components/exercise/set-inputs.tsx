"use client";

import { useId } from "react";
import { EFFORTS, effortHint } from "@/lib/effort";
import type { Effort } from "@/lib/types";

export const WEIGHT_STEP = 2.5;

/** Adds `delta` to a typed number, never below `min`. Blank counts as 0. */
export function stepValue(raw: string, delta: number, min: number): string {
  const current = Number(raw.replace(",", ".")) || 0;
  const next = Math.max(min, Math.round((current + delta) * 100) / 100);
  return String(next);
}

/** "BW" for bodyweight (0 or blank), otherwise "82.5 kg". */
export function weightLabel(weight: string | number | null | undefined): string {
  const value = typeof weight === "number" ? weight : Number(String(weight ?? "").replace(",", "."));
  return !value ? "BW" : `${value} kg`;
}

/** Big kg and reps with round − / + buttons; the number can be typed too. */
export function BigStepper({
  label,
  unit,
  value,
  inputMode,
  onChange,
  onStep,
  ...aria
}: {
  label: string;
  unit: string;
  value: string;
  inputMode: "decimal" | "numeric";
  onChange: (value: string) => void;
  onStep: (dir: 1 | -1) => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const id = useId();
  return (
    <div className="bigstep">
      <button type="button" className="bigstep-btn" onClick={() => onStep(-1)} aria-label={`Less ${label}`}>
        −
      </button>
      <label className="bigstep-value" htmlFor={id}>
        <input
          id={id}
          value={value}
          inputMode={inputMode}
          autoComplete="off"
          aria-label={label}
          {...aria}
          onChange={(e) => onChange(e.target.value)}
          onFocus={(e) => e.target.select()}
          size={Math.max(2, value.length)}
        />
        <span>{unit}</span>
      </label>
      <button type="button" className="bigstep-btn" onClick={() => onStep(1)} aria-label={`More ${label}`}>
        +
      </button>
    </div>
  );
}

/**
 * Easy | Medium | Hard | Very hard as bordered tabs in their colours; one is
 * always chosen. Under them, how many reps that effort means.
 */
export function EffortSeg({
  value,
  onChange,
  labelledBy,
}: {
  value: Effort;
  onChange: (effort: Effort) => void;
  labelledBy: string;
}) {
  const hintId = useId();
  return (
    <div className="effort-pick">
      <div className="effort-seg" role="radiogroup" aria-labelledby={labelledBy} aria-describedby={hintId}>
        {EFFORTS.map((e) => (
          <button
            key={e.value}
            type="button"
            role="radio"
            aria-checked={value === e.value}
            data-effort={e.value}
            onClick={() => onChange(e.value)}
          >
            {e.label}
          </button>
        ))}
      </div>
      <p className="effort-hint" id={hintId} data-effort={value} aria-live="polite">
        {effortHint(value)}
      </p>
    </div>
  );
}
