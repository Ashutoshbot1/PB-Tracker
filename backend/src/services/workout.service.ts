import { addWorkout } from "../repositories/workout.repository.js";
import type {
  CreatedWorkoutResponse,
  InsertWorkoutData,
} from "../types/workout.type.js";

export const createWorkout = async (
  workoutData: InsertWorkoutData,
): Promise<CreatedWorkoutResponse | null> => {
  const workout = await addWorkout(workoutData);
  return workout;
};
