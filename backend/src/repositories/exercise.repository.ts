import { pool } from "../config/db.js";
import type { WorkoutExercise } from "../types/exercise.type.js";

export const findExercisesByWorkoutId = async (
  workoutId: number,
): Promise<WorkoutExercise[]> => {
  const { rows } = await pool.query<WorkoutExercise>(
    `SELECT id, workout_id AS "workoutId", title, position, video_url AS "videoUrls"
     FROM exercises
     WHERE workout_id = $1
     ORDER BY position, id`,
    [workoutId],
  );

  return rows;
};
