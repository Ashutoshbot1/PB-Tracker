import { pool } from "../config/db.js";
import type {
  CreatedWorkoutResponse,
  InsertWorkoutData,
} from "../types/workout.type.js";

export const addWorkout = async (
  workoutData: InsertWorkoutData,
): Promise<CreatedWorkoutResponse | null> => {
  const { userId, title, description, isPublic } = workoutData;
  const { rows } = await pool.query<CreatedWorkoutResponse>(
    `INSERT INTO workouts(user_id, is_public, title, description) VALUES ($1, $2,$3,$4) RETURNING id, user_id AS "userId", is_public AS "isPublic", title, description`,
    [userId, isPublic, title, description],
  );

  return rows[0] || null;
};
