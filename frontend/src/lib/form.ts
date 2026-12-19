import { isEffort } from "./effort";
import type { SetInput } from "./types";

export const LIMITS = {
  title: 80,
  description: 500,
  videoUrls: 5,
  maxWeight: 9999.99,
  maxReps: 1000,
  maxSets: 30,
} as const;

export function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Blank weight means bodyweight (0 kg). Returns null when invalid. */
function parseWeight(raw: string): number | null {
  const value = raw.trim().replace(",", ".");
  if (value === "") return 0;
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(value)) return null;
  const weight = Number(value);
  return weight <= LIMITS.maxWeight ? weight : null;
}

function parseReps(raw: string): number | null {
  const value = raw.trim();
  if (!/^\d{1,4}$/.test(value)) return null;
  const reps = Number(value);
  return reps >= 1 && reps <= LIMITS.maxReps ? reps : null;
}

export function parseSet(weightRaw: string, repsRaw: string, effortRaw: string): SetInput | string {
  const weightKg = parseWeight(weightRaw);
  if (weightKg === null) return "Weight should be a number like 60 or 22.5.";
  const reps = parseReps(repsRaw);
  if (reps === null) return `Reps should be a whole number from 1 to ${LIMITS.maxReps}.`;
  if (!isEffort(effortRaw)) return "Pick how hard the set felt.";
  return { weightKg, reps, effort: effortRaw };
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** One link per line (or separated by spaces). Returns an error string when a link is invalid. */
export function parseVideoUrls(raw: string): string[] | string {
  const urls = raw.split(/\s+/).filter(Boolean);
  if (urls.length > LIMITS.videoUrls) return `Add up to ${LIMITS.videoUrls} video links.`;
  const invalid = urls.find((url) => !isHttpUrl(url));
  if (invalid) return `"${invalid.slice(0, 40)}" isn't a full link. Paste it starting with https://`;
  return urls;
}
