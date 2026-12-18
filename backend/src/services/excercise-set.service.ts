import { pool } from "../config/db.js";
import { BadRequestError } from "../errors/bad-request.error.js";
import { NotFoundError } from "../errors/not-found.error.js";
import {
  deleteExerciseSetById as deleteExerciseSetByIdRepository,
  findSetsByExerciseIds,
  insertExerciseSetByExerciseId,
  lockSetIdsByExerciseId,
  patchExerciseSetById,
  updateSetPositions,
} from "../repositories/excercise-set.repository.js";
import type {
  ExcerciseSetBodyWithoutExcerciseId,
  ExerciseSet,
  UpdateExerciseSetBody,
} from "../types/excercise-set.type.js";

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

export const addExerciseSet = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  set: ExcerciseSetBodyWithoutExcerciseId,
): Promise<ExerciseSet> => {
  const client = await pool.connect();
  let discardClient = false;

  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT e.id
       FROM exercises AS e
       JOIN workouts AS w ON w.id = e.workout_id
       WHERE w.user_id = $1 AND w.id = $2 AND e.id = $3
       FOR UPDATE OF e`,
      [userId, workoutId, exerciseId],
    );

    if (rows.length === 0) {
      throw new NotFoundError("Exercise not found");
    }

    const savedSet = await insertExerciseSetByExerciseId(client, {
      ...set,
      exerciseId,
    });
    await client.query("COMMIT");
    return savedSet;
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

export const updateExerciseSetById = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  setId: number,
  changes: UpdateExerciseSetBody,
): Promise<ExerciseSet> => {
  const set = await patchExerciseSetById(userId, workoutId, exerciseId, setId, changes);

  if (set === null) {
    throw new NotFoundError("Exercise set not found");
  }

  return set;
};

export const reorderExerciseSets = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  setIds: number[],
): Promise<void> => {
  const client = await pool.connect();
  let discardClient = false;

  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT e.id
       FROM exercises AS e
       JOIN workouts AS w ON w.id = e.workout_id
       WHERE w.user_id = $1 AND w.id = $2 AND e.id = $3
       FOR UPDATE OF e`,
      [userId, workoutId, exerciseId],
    );

    if (rows.length === 0) {
      throw new NotFoundError("Exercise not found");
    }

    const currentIds = await lockSetIdsByExerciseId(client, exerciseId);
    const requestedIds = new Set(setIds);
    if (
      setIds.length !== currentIds.length ||
      currentIds.some((id) => !requestedIds.has(id))
    ) {
      throw new BadRequestError("Provide each set of this exercise exactly once");
    }

    await updateSetPositions(client, exerciseId, setIds);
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
