import { NotFoundError } from "../errors/not-found.error.js";
import {
  deleteExerciseSetById as deleteExerciseSetByIdRepository,
  findSetsByExerciseIds,
} from "../repositories/excercise-set.repository.js";
import type { ExerciseSet } from "../types/excercise-set.type.js";

export const getExerciseSetByExerciseIds = async (
  exerciseIds: number[],
): Promise<ExerciseSet[]> => {
  const exerciseSets = await findSetsByExerciseIds(exerciseIds);
  return exerciseSets;
};

export const deleteExerciseSetById = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  setId: number,
): Promise<void> => {
  const deleted = await deleteExerciseSetByIdRepository(
    userId,
    workoutId,
    exerciseId,
    setId,
  );

  if (!deleted) {
    throw new NotFoundError("Exercise set not found");
  }
};
