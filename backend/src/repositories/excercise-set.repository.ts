import type { PoolClient } from "pg";
import { pool } from "../config/db.js";
import type {
  ExcerciseSetBody,
  ExerciseSet,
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
