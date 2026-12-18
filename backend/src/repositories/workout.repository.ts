import { pool } from "../config/db.js";
import type {
  CreatedWorkout,
  InsertWorkoutData,
  UpdateWorkoutBody,
} from "../types/workout.type.js";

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
): Promise<CreatedWorkout[]> => {
  const { rows } = await pool.query<CreatedWorkout>(
    `SELECT id, user_id AS "userId", is_public AS "isPublic", title, description, day, created_at AS "createdAt"
     FROM workouts
     WHERE user_id = $1
     ORDER BY id DESC`,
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
): Promise<CreatedWorkout[]> => {
  const { rows } = await pool.query<CreatedWorkout>(
    `SELECT id, user_id AS "userId", is_public AS "isPublic", title, description, day, created_at AS "createdAt"
     FROM workouts
     WHERE user_id = $1 AND is_public = true
     ORDER BY id DESC`,
    [userId],
  );

  return rows;
};
