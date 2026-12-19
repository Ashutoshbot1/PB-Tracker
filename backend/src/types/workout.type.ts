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

/** A workout in a list, with totals so cards need no extra requests. */
export interface WorkoutListItem extends CreatedWorkout {
  exercises: number;
  sets: number;
  /** Sum of weight × reps over sets that have a weight. */
  volumeKg: number;
}

export interface WorkoutDetail extends CreatedWorkout {
  exercises: WorkoutExerciseWithSets[];
}
