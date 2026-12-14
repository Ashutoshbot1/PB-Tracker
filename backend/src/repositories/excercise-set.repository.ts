import { pool } from "../config/db.js";
import type { ExerciseSet } from "../types/excercise-set.type.js";

export const findSetsByExerciseIds = async (
  exerciseIds: number[],
): Promise<ExerciseSet[]> => {
  const { rows } = await pool.query(
    `SELECT id, exercise_id AS "exerciseId", weight_kg::double precision AS "weightKg", position, reps, effort FROM exercise_sets WHERE exercise_id = ANY($1::INT[]) ORDER BY exercise_id, position, id`,
    [exerciseIds],
  );

  return rows;
};
