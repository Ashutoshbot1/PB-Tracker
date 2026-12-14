import type { ExerciseSet } from "./excercise-set.type.js";

export interface WorkoutExercise {
  id: number;
  workoutId: number;
  title: string;
  position: number;
  videoUrls: string[] | null;
}

export interface WorkoutExerciseWithSets extends WorkoutExercise {
  sets: ExerciseSet[];
}

export interface WorkoutExerciseBody {
  workoutId: number;
  title: string;
}
