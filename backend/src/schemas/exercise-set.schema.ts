import { z } from "zod";
import { exerciseParamsSchema } from "./exercise.schema.js";

export const deleteExerciseSetSchema = z.object({
  params: exerciseParamsSchema.extend({
    setId: z.coerce.number().int().positive().max(2_147_483_647),
  }),
});
