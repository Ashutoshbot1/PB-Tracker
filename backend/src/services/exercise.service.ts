import { findExercisesByWorkoutId } from "../repositories/exercise.repository.js";
import type { WorkoutExercise } from "../types/exercise.type.js";

export const getExercisesByWorkoutId = async (
  workoutId: number,
): Promise<WorkoutExercise[]> => {
  const exercises = await findExercisesByWorkoutId(workoutId);
  return exercises;
};
