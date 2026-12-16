import { z } from "zod";
import { exerciseParamsSchema, exerciseSetBodySchema } from "./exercise.schema.js";

export const deleteExerciseSetSchema = z.object({
  params: exerciseParamsSchema.extend({
    setId: z.coerce.number().int().positive().max(2_147_483_647),
  }),
});

export const createExerciseSetSchema = z.object({
  params: exerciseParamsSchema,
  body: exerciseSetBodySchema,
});
