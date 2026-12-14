import type { PoolClient } from "pg";
import { pool } from "../config/db.js";
import type {
  WorkoutExercise,
  WorkoutExerciseBody,
} from "../types/exercise.type.js";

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

export const insertExerciseByWorkoutId = async (
  client: PoolClient,
  exerciseData: WorkoutExerciseBody,
): Promise<WorkoutExercise> => {
  const { workoutId, title, videoUrls } = exerciseData;
  const { rows: positionRow } = await client.query<{ nextPosition: number }>(
    `SELECT COALESCE(MAX(position), 0) + 1 AS "nextPosition"
   FROM exercises
   WHERE workout_id = $1`,
    [workoutId],
  );

  const position = positionRow[0].nextPosition;

  const { rows } = await client.query<WorkoutExercise>(
    `INSERT INTO exercises (workout_id, position, title, video_url)
   VALUES ($1, $2, $3, $4)
   RETURNING id, workout_id AS "workoutId", position, title,
             video_url AS "videoUrls"`,
    [workoutId, position, title, videoUrls ?? null],
  );

  return rows[0];
};
