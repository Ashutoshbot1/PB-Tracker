import { NotFoundError } from "../errors/not-found.error.js";
import { findExercisesByWorkoutId } from "../repositories/exercise.repository.js";
import {
  findWorkoutByIdForViewer,
  findWorkoutByUserIdAndWorkoutId,
  findWorkoutsByUserId,
  insertWorkout,
  patchWorkoutByWorkoutId,
  deleteWorkoutByWorkoutId as deleteWorkoutByWorkoutIdRepository,
} from "../repositories/workout.repository.js";
import type {
  CreatedWorkout,
  InsertWorkoutData,
  UpdateWorkoutBody,
  WorkoutListItem,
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
): Promise<WorkoutListItem[]> => {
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

export const updateWorkoutByWorkoutId = async (
  userId: number,
  workoutId: number,
  updatedData: UpdateWorkoutBody,
): Promise<CreatedWorkout | null> => {
  const updatedWorkout = await patchWorkoutByWorkoutId(
    userId,
    workoutId,
    updatedData,
  );
  if (updatedWorkout === null) {
    throw new NotFoundError("Workout not found");
  }

  return updatedWorkout;
};

export const deleteWorkoutByWorkoutId = async (
  userId: number,
  workoutId: number,
): Promise<number> => {
  const deletedWorkoutId = await deleteWorkoutByWorkoutIdRepository(
    userId,
    workoutId,
  );

  if (!deletedWorkoutId) {
    throw new NotFoundError("Workout not found!");
  }

  return deletedWorkoutId;
};
