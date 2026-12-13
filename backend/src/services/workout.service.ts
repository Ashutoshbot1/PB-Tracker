import {
  findWorkoutByIdForViewer,
  findWorkoutsByUserId,
  insertWorkout,
} from "../repositories/workout.repository.js";
import type {
  CreatedWorkout,
  InsertWorkoutData,
} from "../types/workout.type.js";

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
): Promise<CreatedWorkout | null> => {
  const workout = await findWorkoutByIdForViewer(workoutId, userId);
  return workout;
};
