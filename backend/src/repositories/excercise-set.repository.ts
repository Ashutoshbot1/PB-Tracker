import type { PoolClient } from "pg";
import { pool } from "../config/db.js";
import type {
  ExcerciseSetBody,
  ExerciseSet,
  UpdateExerciseSetBody,
} from "../types/excercise-set.type.js";

export const findSetsByExerciseIds = async (
  exerciseIds: number[],
): Promise<ExerciseSet[]> => {
  const { rows } = await pool.query(
    `SELECT
     id, exercise_id AS "exerciseId", weight_kg::double precision AS "weightKg", position, reps, effort
     FROM exercise_sets
     WHERE exercise_id = ANY($1::INT[])
     ORDER BY exercise_id, position, id
     `,
    [exerciseIds],
  );

  return rows;
};

export const insertExerciseSetByExerciseId = async (
  client: PoolClient,
  excerciseSetData: ExcerciseSetBody,
): Promise<ExerciseSet> => {
  const { exerciseId, weightKg, reps, effort } = excerciseSetData;
  const { rows: setPosition } = await client.query<{ nextPosition: number }>(
    `SELECT COALESCE(MAX(position),0)+1 AS "nextPosition" FROM exercise_sets WHERE exercise_id = $1`,
    [exerciseId],
  );

  const position = setPosition[0].nextPosition;

  const { rows } = await client.query<ExerciseSet>(
    `INSERT INTO exercise_sets (exercise_id, position, weight_kg, reps, effort) VALUES ($1, $2, $3, $4, $5) RETURNING id, exercise_id AS "exerciseId",  weight_kg::double precision AS "weightKg", position, reps, effort`,
    [exerciseId, position, weightKg, reps, effort],
  );

  return rows[0];
};

export const deleteExerciseSetById = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  setId: number,
): Promise<boolean> => {
  const { rowCount } = await pool.query(
    `DELETE FROM exercise_sets AS s
     USING exercises AS e, workouts AS w
     WHERE s.id = $4
       AND s.exercise_id = e.id
       AND e.id = $3
       AND e.workout_id = w.id
       AND w.id = $2
       AND w.user_id = $1`,
    [userId, workoutId, exerciseId, setId],
  );

  return rowCount === 1;
};

export const patchExerciseSetById = async (
  userId: number,
  workoutId: number,
  exerciseId: number,
  setId: number,
  { weightKg, reps, effort }: UpdateExerciseSetBody,
): Promise<ExerciseSet | null> => {
  const { rows } = await pool.query<ExerciseSet>(
    `UPDATE exercise_sets AS s
     SET weight_kg = COALESCE($5, s.weight_kg),
         reps = COALESCE($6, s.reps),
         effort = COALESCE($7, s.effort),
         updated_at = NOW()
     FROM exercises AS e
     JOIN workouts AS w ON w.id = e.workout_id
     WHERE w.user_id = $1 AND w.id = $2 AND e.id = $3
       AND s.id = $4 AND s.exercise_id = e.id
     RETURNING s.id, s.exercise_id AS "exerciseId",
               s.weight_kg::double precision AS "weightKg",
               s.position, s.reps, s.effort`,
    [userId, workoutId, exerciseId, setId, weightKg ?? null, reps ?? null, effort ?? null],
  );

  return rows[0] ?? null;
};

export const lockSetIdsByExerciseId = async (
  client: PoolClient,
  exerciseId: number,
): Promise<number[]> => {
  const { rows } = await client.query<{ id: number }>(
    `SELECT id FROM exercise_sets
     WHERE exercise_id = $1
     ORDER BY id
     FOR UPDATE`,
    [exerciseId],
  );

  return rows.map(({ id }) => id);
};

export const updateSetPositions = async (
  client: PoolClient,
  exerciseId: number,
  setIds: number[],
): Promise<void> => {
  await client.query(
    `UPDATE exercise_sets AS s
     SET position = ordered.position::int,
         updated_at = NOW()
     FROM unnest($2::int[]) WITH ORDINALITY AS ordered(id, position)
     WHERE s.exercise_id = $1 AND s.id = ordered.id
       AND s.position IS DISTINCT FROM ordered.position`,
    [exerciseId, setIds],
  );
};
