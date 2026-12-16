import { pool } from "../config/db.js";
import { BadRequestError } from "../errors/bad-request.error.js";
import { NotFoundError } from "../errors/not-found.error.js";
import { insertExerciseSetByExerciseId } from "../repositories/excercise-set.repository.js";
import {
  deleteExerciseByExerciseId as deleteExerciseByExerciseIdRepository,
  findExercisesByWorkoutId,
  insertExerciseByWorkoutId,
  lockExerciseIdsByWorkoutId,
  patchExerciseWithExerciseId,
  updateExercisePositions,
} from "../repositories/exercise.repository.js";
import type { ExerciseSet } from "../types/excercise-set.type.js";
import type {
  UpdatedExcerciseBody,
  WorkoutExcerciseWithSetsBody,
  WorkoutExercise,
  WorkoutExerciseWithSets,
} from "../types/exercise.type.js";

export const getExercisesByWorkoutId = async (
  workoutId: number,
): Promise<WorkoutExercise[]> => {
  const exercises = await findExercisesByWorkoutId(workoutId);
  return exercises;
};

export const addExerciseWithSetsByWorkoutId = async (
  workoutId: number,
  userId: number,
  exerciseData: WorkoutExcerciseWithSetsBody,
): Promise<WorkoutExerciseWithSets> => {
  const client = await pool.connect();
  let discardClient = false;

  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT id FROM workouts
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [workoutId, userId],
    );

    if (rows.length === 0) {
      throw new NotFoundError("Workout not found");
    }

    const exercise = await insertExerciseByWorkoutId(client, {
      workoutId,
      title: exerciseData.title,
      videoUrls: exerciseData.videoUrls,
    });

    const sets: ExerciseSet[] = [];
    for (const set of exerciseData.sets) {
      const savedSet = await insertExerciseSetByExerciseId(client, {
        ...set,
        exerciseId: exercise.id,
      });
      sets.push(savedSet);
    }

    await client.query("COMMIT");
    return { ...exercise, sets };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      discardClient = true;
    }
    throw error;
  } finally {
    client.release(discardClient);
  }
};

export const updateExerciseByExerciseId = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  exerciseData: UpdatedExcerciseBody,
): Promise<WorkoutExerciseWithSets> => {
  const updatedExercise = await patchExerciseWithExerciseId(
    userId,
    workoutId,
    exerciseId,
    exerciseData,
  );

  if (updatedExercise === null) {
    throw new NotFoundError("Exercise not found");
  }

  return updatedExercise;
};

export const deleteExerciseByExerciseId = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
): Promise<void> => {
  const deleted = await deleteExerciseByExerciseIdRepository(
    userId,
    workoutId,
    exerciseId,
  );

  if (!deleted) {
    throw new NotFoundError("Exercise not found");
  }
};

export const reorderWorkoutExercises = async (
  userId: number,
  workoutId: number,
  exerciseIds: number[],
): Promise<void> => {
  const client = await pool.connect();
  let discardClient = false;

  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT id FROM workouts
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [workoutId, userId],
    );

    if (rows.length === 0) {
      throw new NotFoundError("Workout not found");
    }

    const currentIds = await lockExerciseIdsByWorkoutId(client, workoutId);
    const requestedIds = new Set(exerciseIds);
    if (
      exerciseIds.length !== currentIds.length ||
      currentIds.some((id) => !requestedIds.has(id))
    ) {
      throw new BadRequestError("Provide each exercise in this workout exactly once");
    }

    await updateExercisePositions(client, workoutId, exerciseIds);
    await client.query("COMMIT");
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      discardClient = true;
    }
    throw error;
  } finally {
    client.release(discardClient);
  }
};
