"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { loginPath } from "@/lib/data";
import { LIMITS, parseSet, parseVideoUrls, text } from "@/lib/form";
import { clearSessionToken } from "@/lib/session";
import type { ActionState, Exercise, SetInput, Workout } from "@/lib/types";
import { isWeekday } from "@/lib/weekday";

function fail(message: string, fieldErrors?: Record<string, string>): ActionState {
  return { ok: false, message, fieldErrors };
}

/** A rejected field: the form shows `message` under it. */
function failOn(field: string, message: string): ActionState {
  return fail(message, { [field]: message });
}

/** Which input a set's parse error is about. */
function failSet(message: string): ActionState {
  const field = message.startsWith("Weight") ? "weight" : message.startsWith("Reps") ? "reps" : "effort";
  return failOn(field, message);
}

/** The API's names for the fields our forms show errors under. */
const API_FIELDS: Record<string, string> = {
  title: "title",
  description: "description",
  day: "day",
  videoUrls: "videoUrls",
  weightKg: "weight",
  reps: "reps",
  effort: "effort",
};

/** Keeps the API's field errors that a form can show under a field; null when none can be. */
function apiFieldErrors(errors?: Record<string, string>): Record<string, string> | null {
  const known = Object.entries(errors ?? {}).flatMap(([name, message]) =>
    API_FIELDS[name] ? [[API_FIELDS[name], message] as const] : [],
  );
  return known.length ? Object.fromEntries(known) : null;
}

function validId(id: unknown): id is number {
  return typeof id === "number" && Number.isInteger(id) && id > 0 && id <= 2_147_483_647;
}

/**
 * Runs an API mutation, refreshes the current page on success and turns API
 * errors into form state. An expired session sends the user to sign in again.
 */
async function mutate(returnTo: string, run: () => Promise<unknown>): Promise<ActionState> {
  let expired = false;
  try {
    await run();
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        expired = true;
      } else if (error.status === 404) {
        return fail("This item no longer exists. Refresh the page and try again.");
      } else if (error.status === 400) {
        const fields = apiFieldErrors(error.fieldErrors);
        return fail("Some values weren't accepted. Check the form and try again.", fields ?? undefined);
      } else {
        return fail(error.status === 503 ? error.message : "Something went wrong on our side. Please try again.");
      }
    } else {
      throw error;
    }
  }

  if (expired) {
    await clearSessionToken();
    redirect(loginPath(returnTo));
  }

  refresh();
  return { ok: true, doneAt: Date.now() };
}

/* ---------- Workouts ---------- */

export async function createWorkout(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const title = text(formData, "title");
  const description = text(formData, "description");
  const isPublic = formData.get("isPublic") === "on";
  const day = formData.get("day");
  if (day && !isWeekday(day)) return failOn("day", "Pick a day from the list.");

  if (!title) return failOn("title", "Give the workout a name.");
  if (title.length > LIMITS.title) return failOn("title", `Keep the name under ${LIMITS.title} characters.`);
  if (description.length > LIMITS.description) return failOn("description", `Keep notes under ${LIMITS.description} characters.`);

  const result: { workout?: Workout } = {};
  const state = await mutate("/workouts", async () => {
    result.workout = await api<Workout>("/workouts", {
      method: "POST",
      body: { title, isPublic, ...(description ? { description } : {}), ...(isWeekday(day) ? { day } : {}) },
    });
  });
  if (!state.ok || !result.workout) return state;

  // Straight on to the first exercise.
  redirect(`/workouts/${result.workout.id}?add=exercise`);
}

export async function updateWorkoutDetails(
  workoutId: number,
  hadDescription: boolean,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!validId(workoutId)) return fail("Invalid workout.");
  const title = text(formData, "title");
  const description = text(formData, "description");
  const day = formData.get("day");
  // Sent by the edit sheet's share switch: "on" or "off". Absent means unchanged.
  const sharing = formData.get("sharing");

  if (!title) return failOn("title", "Give the workout a name.");
  if (title.length > LIMITS.title) return failOn("title", `Keep the name under ${LIMITS.title} characters.`);
  if (description.length > LIMITS.description) return failOn("description", `Keep notes under ${LIMITS.description} characters.`);
  if (day && !isWeekday(day)) return failOn("day", "Pick a day from the list.");
  if (!description && hadDescription) {
    return failOn("description", "Notes can't be emptied yet. Edit them to something short instead.");
  }

  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}`, {
      method: "PATCH",
      // "Any" clears the day, so it is always sent.
      body: {
        title,
        ...(description ? { description } : {}),
        day: isWeekday(day) ? day : null,
        ...(sharing === "on" || sharing === "off" ? { isPublic: sharing === "on" } : {}),
      },
    }),
  );
}

export async function setWorkoutSharing(workoutId: number, isPublic: boolean): Promise<ActionState> {
  if (!validId(workoutId) || typeof isPublic !== "boolean") return fail("Invalid request.");
  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}`, { method: "PATCH", body: { isPublic } }),
  );
}

export async function deleteWorkout(workoutId: number): Promise<ActionState> {
  if (!validId(workoutId)) return fail("Invalid workout.");
  const state = await mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}`, { method: "DELETE" }),
  );
  if (!state.ok) return state;
  redirect("/workouts");
}

/* ---------- Exercises ---------- */

export async function addExercise(workoutId: number, _prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!validId(workoutId)) return fail("Invalid workout.");

  const title = text(formData, "title");
  if (!title) return failOn("title", "Name the exercise, for example Squat.");
  if (title.length > LIMITS.title) return failOn("title", `Keep the name under ${LIMITS.title} characters.`);

  const videoUrls = parseVideoUrls(text(formData, "videoUrls"));
  if (typeof videoUrls === "string") return failOn("videoUrls", videoUrls);

  const weights = formData.getAll("weight").map(String);
  const reps = formData.getAll("reps").map(String);
  const efforts = formData.getAll("effort").map(String);
  if (reps.length > LIMITS.maxSets) return failOn("sets", `Add up to ${LIMITS.maxSets} sets at a time.`);

  const sets: SetInput[] = [];
  for (let i = 0; i < reps.length; i++) {
    const set = parseSet(weights[i] ?? "", reps[i] ?? "", efforts[i] ?? "");
    if (typeof set === "string") return failOn("sets", `Set ${i + 1}: ${set}`);
    sets.push(set);
  }

  return mutate(`/workouts/${workoutId}`, () =>
    api<Exercise>(`/workouts/${workoutId}/exercises`, {
      method: "POST",
      body: { title, sets, ...(videoUrls.length ? { videoUrls } : {}) },
    }),
  );
}

export async function updateExercise(
  workoutId: number,
  exerciseId: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!validId(workoutId) || !validId(exerciseId)) return fail("Invalid exercise.");

  const title = text(formData, "title");
  if (!title) return failOn("title", "Name the exercise.");
  if (title.length > LIMITS.title) return failOn("title", `Keep the name under ${LIMITS.title} characters.`);

  const videoUrls = parseVideoUrls(text(formData, "videoUrls"));
  if (typeof videoUrls === "string") return failOn("videoUrls", videoUrls);

  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/${exerciseId}`, {
      method: "PATCH",
      body: { title, videoUrls },
    }),
  );
}

export async function deleteExercise(workoutId: number, exerciseId: number): Promise<ActionState> {
  if (!validId(workoutId) || !validId(exerciseId)) return fail("Invalid exercise.");
  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/${exerciseId}`, { method: "DELETE" }),
  );
}

export async function reorderExercises(workoutId: number, exerciseIds: number[]): Promise<ActionState> {
  if (!validId(workoutId) || !Array.isArray(exerciseIds) || !exerciseIds.every(validId)) {
    return fail("Invalid order.");
  }
  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/order`, { method: "PATCH", body: { exerciseIds } }),
  );
}

/* ---------- Sets ---------- */

export async function reorderSets(workoutId: number, exerciseId: number, setIds: number[]): Promise<ActionState> {
  if (!validId(workoutId) || !validId(exerciseId) || !Array.isArray(setIds) || !setIds.every(validId)) {
    return fail("Invalid order.");
  }
  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/${exerciseId}/sets/order`, { method: "PATCH", body: { setIds } }),
  );
}

function readSet(formData: FormData): SetInput | string {
  return parseSet(text(formData, "weight"), text(formData, "reps"), text(formData, "effort"));
}

export async function addSet(
  workoutId: number,
  exerciseId: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!validId(workoutId) || !validId(exerciseId)) return fail("Invalid exercise.");
  const set = readSet(formData);
  if (typeof set === "string") return failSet(set);

  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/${exerciseId}/sets`, { method: "POST", body: set }),
  );
}

export async function updateSet(
  workoutId: number,
  exerciseId: number,
  setId: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!validId(workoutId) || !validId(exerciseId) || !validId(setId)) return fail("Invalid set.");
  const set = readSet(formData);
  if (typeof set === "string") return failSet(set);

  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/${exerciseId}/sets/${setId}`, { method: "PATCH", body: set }),
  );
}

export async function deleteSet(workoutId: number, exerciseId: number, setId: number): Promise<ActionState> {
  if (!validId(workoutId) || !validId(exerciseId) || !validId(setId)) return fail("Invalid set.");
  return mutate(`/workouts/${workoutId}`, () =>
    api(`/workouts/${workoutId}/exercises/${exerciseId}/sets/${setId}`, { method: "DELETE" }),
  );
}
