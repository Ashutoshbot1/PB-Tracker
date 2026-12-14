import { findSetsByExerciseIds } from "../repositories/excercise-set.repository.js";
import type { ExerciseSet } from "../types/excercise-set.type.js";

export const getExerciseSetByExerciseIds = async (
  exerciseIds: number[],
): Promise<ExerciseSet[]> => {
  const exerciseSets = await findSetsByExerciseIds(exerciseIds);
  return exerciseSets;
};
