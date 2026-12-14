type ExerciseEffort = "easy" | "medium" | "hard" | "very_hard";
export interface ExerciseSet {
  id: number;
  exerciseId: number;
  weightKg: number | null;
  position: number;
  reps: number;
  effort: ExerciseEffort;
}
