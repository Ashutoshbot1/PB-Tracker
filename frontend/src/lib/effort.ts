import type { Effort } from "./types";

export const EFFORTS: { value: Effort; label: string; short: string }[] = [
  { value: "easy", label: "Easy", short: "E" },
  { value: "medium", label: "Medium", short: "M" },
  { value: "hard", label: "Hard", short: "H" },
  { value: "very_hard", label: "Very hard", short: "VH" },
];

export function effortLabel(effort: Effort): string {
  return EFFORTS.find((e) => e.value === effort)?.label ?? effort;
}

export function isEffort(value: unknown): value is Effort {
  return EFFORTS.some((e) => e.value === value);
}

/**
 * What an effort means: how many reps the lifter can do with that weight.
 * Easy more than 13, Medium up to 10, Hard up to 8, Very hard fewer than 6.
 */
const EFFORT_HINTS: Record<Effort, string> = {
  easy: "You can do more than 13 reps with this weight.",
  medium: "You can do up to 10 reps with this weight.",
  hard: "You can do up to 8 reps with this weight.",
  very_hard: "You can do fewer than 6 reps with this weight.",
};

export function effortHint(effort: Effort): string {
  return EFFORT_HINTS[effort];
}
