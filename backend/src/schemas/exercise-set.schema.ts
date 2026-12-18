import { z } from "zod";
import { exerciseParamsSchema, exerciseSetBodySchema } from "./exercise.schema.js";

const exerciseSetParamsSchema = exerciseParamsSchema.extend({
  setId: z.coerce.number().int().positive().max(2_147_483_647),
});

export const deleteExerciseSetSchema = z.object({
  params: exerciseSetParamsSchema,
});

export const createExerciseSetSchema = z.object({
  params: exerciseParamsSchema,
  body: exerciseSetBodySchema,
});

export const reorderExerciseSetsSchema = z.object({
  params: exerciseParamsSchema,
  body: z.object({
    setIds: z
      .array(z.number().int().positive().max(2_147_483_647))
      .refine((ids) => new Set(ids).size === ids.length, {
        message: "Set IDs must be unique",
      }),
  }),
});

export const updateExerciseSetSchema = z.object({
  params: exerciseSetParamsSchema,
  body: exerciseSetBodySchema
    .partial()
    .refine(
      (body) => Object.values(body).some((value) => value !== undefined),
      { message: "Provide at least one field to update" },
    ),
});
