import { TIME_ZONE } from "./site";
import type { Exercise, ExerciseSet } from "./types";

const kgFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function formatKg(weight: number | null): string {
  if (weight === null) return "—";
  if (weight === 0) return "BW";
  return `${kgFormat.format(weight)} kg`;
}

function setVolume(set: ExerciseSet): number {
  return (set.weightKg ?? 0) * set.reps;
}

/** "85", or "BW" for bodyweight: the number without its unit. */
export function kgValue(weight: number | null | undefined): string {
  return weight ? String(weight) : "BW";
}

export function workoutTotals(exercises: Exercise[]) {
  let sets = 0;
  let volume = 0;
  for (const exercise of exercises) {
    sets += exercise.sets.length;
    for (const set of exercise.sets) volume += setVolume(set);
  }
  return { exercises: exercises.length, sets, volume };
}

export function formatVolume(volume: number): string {
  if (volume >= 10_000) return `${kgFormat.format(Math.round(volume / 100) / 10)} t`;
  return `${kgFormat.format(Math.round(volume))} kg`;
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** "Dec 2026", or null for a missing or bad date. */
export function formatMonthYear(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: TIME_ZONE }).format(date);
}

/**
 * Words a join date can be searched by: "dec december 2026 12/2026 2026-12".
 * Empty for a missing or bad date.
 */
export function joinSearchWords(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-IN", { ...options, timeZone: TIME_ZONE }).format(date);
  const year = part({ year: "numeric" });
  const mm = part({ month: "2-digit" });
  return [part({ month: "short" }), part({ month: "long" }), year, `${mm}/${year}`, `${year}-${mm}`]
    .join(" ")
    .toLowerCase();
}
