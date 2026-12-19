import { pool } from "../config/db.js";
import type {
  CreatedWorkout,
  InsertWorkoutData,
  UpdateWorkoutBody,
  WorkoutListItem,
} from "../types/workout.type.js";

/** Columns for workout lists: the workout plus its exercise, set and volume totals. */
const WORKOUT_LIST_SELECT = `
  SELECT w.id, w.user_id AS "userId", w.is_public AS "isPublic", w.title, w.description, w.day,
         w.created_at AS "createdAt",
         (SELECT count(*) FROM exercises e WHERE e.workout_id = w.id)::int AS "exercises",
         (SELECT count(*) FROM exercise_sets s JOIN exercises e ON e.id = s.exercise_id
           WHERE e.workout_id = w.id)::int AS "sets",
         (SELECT coalesce(sum(s.weight_kg * s.reps), 0) FROM exercise_sets s
           JOIN exercises e ON e.id = s.exercise_id WHERE e.workout_id = w.id)::float8 AS "volumeKg"
  FROM workouts w`;

export const insertWorkout = async (
  workoutData: InsertWorkoutData,
): Promise<CreatedWorkout | null> => {
  const { userId, title, description, isPublic, day } = workoutData;
  const { rows } = await pool.query<CreatedWorkout>(
    `INSERT INTO workouts(user_id, is_public, title, description, day) VALUES ($1, $2, $3, $4, $5) RETURNING id, user_id AS "userId", is_public AS "isPublic", title, description, day, created_at AS "createdAt"`,
    [userId, isPublic, title, description, day ?? null],
  );

  return rows[0] || null;
};

export const findWorkoutsByUserId = async (
  userId: number,
): Promise<WorkoutListItem[]> => {
  const { rows } = await pool.query<WorkoutListItem>(
    `${WORKOUT_LIST_SELECT}
     WHERE w.user_id = $1
     ORDER BY w.id DESC`,
    [userId],
  );

  return rows;
};

export const findWorkoutByUserIdAndWorkoutId = async (
  userId: number,
  workoutId: number,
): Promise<CreatedWorkout | null> => {
  const { rows } = await pool.query(
    `
      SELECT id, user_id AS "userId", is_public AS "isPublic", title, description, day, created_at AS "createdAt" 
      FROM workouts WHERE user_id = $1 AND id = $2
    `,
    [userId, workoutId],
  );
  return rows[0] ?? null;
};

export const findWorkoutByIdForViewer = async (
  workoutId: number,
  viewerId: number,
): Promise<CreatedWorkout | null> => {
  const { rows } = await pool.query<CreatedWorkout>(
    `SELECT id, user_id AS "userId", is_public AS "isPublic", title, description, day, created_at AS "createdAt" FROM workouts WHERE id = $1 AND (user_id = $2 OR is_public = true)`,
    [workoutId, viewerId],
  );

  return rows[0] ?? null;
};

export const patchWorkoutByWorkoutId = async (
  userId: number,
  workoutId: number,
  updatedData: UpdateWorkoutBody,
): Promise<CreatedWorkout | null> => {
  const { title, description, isPublic, day } = updatedData;
  const { rows } = await pool.query(
    `
    UPDATE workouts 
      SET title = COALESCE ($3, title),
          description = COALESCE ($4, description),
          is_public = COALESCE ($5, is_public),
          -- day can be cleared, so it is only touched when it was sent.
          day = CASE WHEN $6::boolean THEN $7::text ELSE day END,
          updated_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING id, user_id AS "userId", is_public AS "isPublic",
          title, description, day, created_at AS "createdAt"
    `,
    [
      workoutId,
      userId,
      title ?? null,
      description ?? null,
      isPublic ?? null,
      day !== undefined,
      day ?? null,
    ],
  );

  return rows[0] ?? null;
};

export const deleteWorkoutByWorkoutId = async (
  userId: number,
  workoutId: number,
): Promise<number | null> => {
  const { rows } = await pool.query(
    `DELETE FROM workouts WHERE user_id = $1 AND id = $2 RETURNING id`,
    [userId, workoutId],
  );

  return rows?.[0]?.id ?? null;
};

/** A user's shared workouts, newest first, as anyone signed in may see them. */
export const findPublicWorkoutsByUserId = async (
  userId: number,
): Promise<WorkoutListItem[]> => {
  const { rows } = await pool.query<WorkoutListItem>(
    `${WORKOUT_LIST_SELECT}
     WHERE w.user_id = $1 AND w.is_public = true
     ORDER BY w.id DESC`,
    [userId],
  );

  return rows;
};
