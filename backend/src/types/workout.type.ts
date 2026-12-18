import type { WorkoutExerciseWithSets } from "./exercise.type.js";

export const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

/** The weekday a workout is planned for, e.g. legs on Saturday. */
export type Weekday = (typeof WEEKDAYS)[number];

export interface CreateWorkoutBody {
  isPublic: boolean;
  title: string;
  description?: string;
  day?: Weekday | null;
}

export interface UpdateWorkoutBody {
  isPublic?: boolean;
  title?: string;
  description?: string;
  /** null clears the day; undefined leaves it as it is. */
  day?: Weekday | null;
}

export interface InsertWorkoutData extends CreateWorkoutBody {
  userId: number;
}

export interface CreatedWorkout {
  id: number;
  userId: number;
  isPublic: boolean;
  title: string;
  description: string | null;
  day: Weekday | null;
  createdAt: Date;
}

export interface WorkoutDetail extends CreatedWorkout {
  exercises: WorkoutExerciseWithSets[];
}
