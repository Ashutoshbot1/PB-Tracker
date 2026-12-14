import { findExercisesByWorkoutId } from "../repositories/exercise.repository.js";
import {
  findWorkoutByIdForViewer,
  findWorkoutsByUserId,
  insertWorkout,
} from "../repositories/workout.repository.js";
import type {
  CreatedWorkout,
  InsertWorkoutData,
  WorkoutDetail,
} from "../types/workout.type.js";
import { getExerciseSetByExerciseIds } from "./excercise-set.service.js";

export const createWorkout = async (
  workoutData: InsertWorkoutData,
): Promise<CreatedWorkout | null> => {
  const workout = await insertWorkout(workoutData);
  return workout;
};

export const getWorkoutsByUserId = async (
  userId: number,
): Promise<CreatedWorkout[]> => {
  const workouts = await findWorkoutsByUserId(userId);

  return workouts;
};

export const getWorkoutByIdForViewer = async (
  workoutId: number,
  userId: number,
): Promise<WorkoutDetail | null> => {
  const workout = await findWorkoutByIdForViewer(workoutId, userId);
  if (workout === null) {
    return null;
  }
  const exercises = await findExercisesByWorkoutId(workoutId);

  const exerciseIds: number[] = exercises.map((exercise) => exercise.id);
  const exerciseSets = await getExerciseSetByExerciseIds(exerciseIds);
  const exercisesWithSets = exercises.map((exercise) => {
    const sets = exerciseSets.filter((set) => set.exerciseId === exercise.id);
    return { ...exercise, sets };
  });

  return { ...workout, exercises: exercisesWithSets };
};
