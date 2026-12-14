import type { ExerciseEffort } from "../constants/exercise-effort.js";

export interface ExerciseSet {
  id: number;
  exerciseId: number;
  weightKg: number | null;
  position: number;
  reps: number;
  effort: ExerciseEffort;
}
