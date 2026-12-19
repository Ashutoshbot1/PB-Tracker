import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { api, ApiError } from "./api";
import { getSessionToken } from "./session";
import type { LifterWithWorkouts, PublicUser, UserProfile, UserStats, Workout, WorkoutDetail, WorkoutListItem } from "./types";

export function loginPath(next?: string): string {
  return next ? `/login?next=${encodeURIComponent(next)}` : "/login";
}

/** Signed-in user's profile, or null. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<UserProfile | null> => {
  if (!(await getSessionToken())) return null;
  try {
    const me = await api<UserProfile>("/auth/me");
    return Number.isFinite(Number(me.userId)) ? me : null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

/** Signed-in user's id, or null. */
export async function getCurrentUserId(): Promise<number | null> {
  const me = await getCurrentUser();
  return me ? Number(me.userId) : null;
}

/** Totals for the account page. Null when the API is too old to have them. */
export async function getUserStats(): Promise<UserStats | null> {
  try {
    return await api<UserStats>("/auth/me/stats");
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect(loginPath("/account"));
      // Older API without /auth/me/stats: count from the workouts instead.
      if (error.status === 404) return countStatsFromWorkouts();
    }
    throw error;
  }
}

/** Every lifter for the home page. Null when the API is too old to list them. */
export async function getUsers(): Promise<PublicUser[] | null> {
  try {
    return await api<PublicUser[]>("/users");
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect(loginPath("/home"));
      if (error.status === 404) return null;
    }
    throw error;
  }
}

/** A lifter and their shared workouts, or the 404 page. */
export const getLifter = cache(async (id: number): Promise<LifterWithWorkouts> => {
  try {
    return await api<LifterWithWorkouts>(`/users/${id}`);
  } catch (error) {
    handleReadError(error, `/users/${id}`);
  }
});

async function countStatsFromWorkouts(): Promise<UserStats> {
  const workouts = await api<Workout[]>("/workouts");
  const details = await Promise.all(workouts.map((w) => api<WorkoutDetail>(`/workouts/${w.id}`)));
  const stats: UserStats = {
    workouts: workouts.length,
    sharedWorkouts: workouts.filter((w) => w.isPublic).length,
    exercises: 0,
    sets: 0,
    volumeKg: 0,
  };
  for (const workout of details) {
    stats.exercises += workout.exercises.length;
    for (const exercise of workout.exercises) {
      stats.sets += exercise.sets.length;
      for (const set of exercise.sets) stats.volumeKg += (set.weightKg ?? 0) * set.reps;
    }
  }
  return stats;
}

export async function requireUserId(next: string): Promise<number> {
  const userId = await getCurrentUserId();
  if (userId === null) redirect(loginPath(next));
  return userId;
}

function handleReadError(error: unknown, next: string): never {
  if (error instanceof ApiError) {
    if (error.status === 401) redirect(loginPath(next));
    // The API answers 404 for both missing and private workouts.
    if (error.status === 404 || error.status === 400) notFound();
  }
  throw error;
}

export async function getWorkouts(): Promise<WorkoutListItem[]> {
  try {
    return await api<WorkoutListItem[]>("/workouts");
  } catch (error) {
    handleReadError(error, "/workouts");
  }
}

export const getWorkout = cache(async (id: number): Promise<WorkoutDetail> => {
  try {
    return await api<WorkoutDetail>(`/workouts/${id}`);
  } catch (error) {
    handleReadError(error, `/workouts/${id}`);
  }
});

/** Accepts only positive integer ids that fit PostgreSQL SERIAL. */
export function parseId(raw: string): number | null {
  if (!/^\d{1,10}$/.test(raw)) return null;
  const id = Number(raw);
  return id > 0 && id <= 2_147_483_647 ? id : null;
}

/** Keeps redirects on this site: only plain relative paths are allowed. */
export function safeNextPath(raw: string | null | undefined, fallback = "/home"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}
