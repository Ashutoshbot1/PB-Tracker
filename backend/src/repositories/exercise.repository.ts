import type { PoolClient } from "pg";
import { pool } from "../config/db.js";
import type {
  UpdatedExcerciseBody,
  WorkoutExercise,
  WorkoutExerciseBody,
  WorkoutExerciseWithSets,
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

export const patchExerciseWithExerciseId = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  exerciseData: UpdatedExcerciseBody,
): Promise<WorkoutExerciseWithSets | null> => {
  const { title, videoUrls } = exerciseData;
  const { rows } = await pool.query<WorkoutExerciseWithSets>(
    `WITH updated_exercise AS (
       UPDATE exercises AS e
       SET title = COALESCE($4, e.title),
           video_url = COALESCE($5, e.video_url),
           updated_at = NOW()
       WHERE e.workout_id = $2
         AND e.id = $3
         AND EXISTS (
           SELECT 1
           FROM workouts AS w
           WHERE w.id = e.workout_id AND w.user_id = $1
         )
       RETURNING e.id, e.workout_id, e.title, e.position, e.video_url
     )
     SELECT e.id, e.workout_id AS "workoutId", e.title, e.position,
            e.video_url AS "videoUrls",
            COALESCE((
              SELECT jsonb_agg(
                jsonb_build_object(
                  'id', s.id,
                  'exerciseId', s.exercise_id,
                  'weightKg', s.weight_kg,
                  'position', s.position,
                  'reps', s.reps,
                  'effort', s.effort
                ) ORDER BY s.position, s.id
              )
              FROM exercise_sets AS s
              WHERE s.exercise_id = e.id
            ), '[]'::jsonb) AS sets
     FROM updated_exercise AS e`,
    [userId, workoutId, exerciseId, title ?? null, videoUrls ?? null],
  );

  return rows[0] ?? null;
};

export const deleteExerciseByExerciseId = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
): Promise<boolean> => {
  const { rowCount } = await pool.query(
    `DELETE FROM exercises AS e
     WHERE e.workout_id = $2
       AND e.id = $3
       AND EXISTS (
         SELECT 1
         FROM workouts AS w
         WHERE w.id = e.workout_id AND w.user_id = $1
       )`,
    [userId, workoutId, exerciseId],
  );

  return rowCount === 1;
};

export const lockExerciseIdsByWorkoutId = async (
  client: PoolClient,
  workoutId: number,
): Promise<number[]> => {
  const { rows } = await client.query<{ id: number }>(
    `SELECT id FROM exercises
     WHERE workout_id = $1
     ORDER BY id
     FOR UPDATE`,
    [workoutId],
  );

  return rows.map(({ id }) => id);
};

export const updateExercisePositions = async (
  client: PoolClient,
  workoutId: number,
  exerciseIds: number[],
): Promise<void> => {
  await client.query(
    `UPDATE exercises AS e
     SET position = ordered.position::int,
         updated_at = NOW()
     FROM unnest($2::int[]) WITH ORDINALITY AS ordered(id, position)
     WHERE e.workout_id = $1 AND e.id = ordered.id
       AND e.position IS DISTINCT FROM ordered.position`,
    [workoutId, exerciseIds],
  );
};
