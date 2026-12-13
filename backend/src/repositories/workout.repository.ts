import { pool } from "../config/db.js";
import type {
  CreatedWorkout,
  InsertWorkoutData,
} from "../types/workout.type.js";

export const insertWorkout = async (
  workoutData: InsertWorkoutData,
): Promise<CreatedWorkout | null> => {
  const { userId, title, description, isPublic } = workoutData;
  const { rows } = await pool.query<CreatedWorkout>(
    `INSERT INTO workouts(user_id, is_public, title, description) VALUES ($1, $2,$3,$4) RETURNING id, user_id AS "userId", is_public AS "isPublic", title, description`,
    [userId, isPublic, title, description],
  );

  return rows[0] || null;
};

export const findWorkoutsByUserId = async (
  userId: number,
): Promise<CreatedWorkout[]> => {
  const { rows } = await pool.query<CreatedWorkout>(
    `SELECT id, user_id AS "userId", is_public AS "isPublic", title, description
     FROM workouts
     WHERE user_id = $1
     ORDER BY id DESC`,
    [userId],
  );

  return rows;
};

export const findWorkoutByIdForViewer = async (
  workoutId: number,
  viewerId: number,
): Promise<CreatedWorkout | null> => {
  const { rows } = await pool.query<CreatedWorkout>(
    `SELECT id, user_id AS "userId", is_public AS "isPublic", title, description FROM workouts WHERE id = $1 AND (user_id = $2 OR is_public = true)`,
    [workoutId, viewerId],
  );

  return rows[0] ?? null;
};
