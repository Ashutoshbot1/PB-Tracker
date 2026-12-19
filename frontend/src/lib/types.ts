// Shapes returned by the PB-Tracker API (backend/src/types).

import type { Weekday } from "./weekday";

export type Effort = "easy" | "medium" | "hard" | "very_hard";

export interface Workout {
  id: number;
  userId: number;
  isPublic: boolean;
  title: string;
  description: string | null;
  /** Planned weekday. Missing from API versions before days were added. */
  day?: Weekday | null;
  /** ISO timestamp. Missing from API versions before dates were added. */
  createdAt?: string;
}

/** A workout in a list. Totals are missing from older API versions. */
export interface WorkoutListItem extends Workout {
  exercises?: number;
  sets?: number;
  volumeKg?: number;
}

/** The signed-in user. Older API versions return only userId. */
export interface UserProfile {
  userId: number | string;
  name?: string | null;
  email?: string | null;
  profilePicture?: string | null;
  /** ISO timestamp of sign-up. */
  createdAt?: string;
}

/** A lifter as other users see them (no email). */
export interface PublicUser {
  id: number;
  name: string | null;
  profilePicture: string | null;
  workouts: number;
  createdAt: string;
  /** sha256 of the lowercased email (never the email itself). */
  emailHash?: string | null;
}

export interface LifterWithWorkouts {
  user: PublicUser;
  /** Only workouts the lifter has shared. */
  workouts: WorkoutListItem[];
}

export interface UserStats {
  workouts: number;
  sharedWorkouts: number;
  exercises: number;
  sets: number;
  volumeKg: number;
}

export interface ExerciseSet {
  id: number;
  exerciseId: number;
  weightKg: number | null;
  position: number;
  reps: number;
  effort: Effort;
}

export interface Exercise {
  id: number;
  workoutId: number;
  title: string;
  position: number;
  videoUrls: string[] | null;
  sets: ExerciseSet[];
}

export interface WorkoutDetail extends Workout {
  exercises: Exercise[];
}

export interface SetInput {
  weightKg: number;
  reps: number;
  effort: Effort;
}

/** Result returned by every form action. */
export interface ActionState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Changes on every successful submit so forms can reset themselves. */
  doneAt?: number;
}

export const idleState: ActionState = { ok: false };
