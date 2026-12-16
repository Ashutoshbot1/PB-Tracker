import { z } from "zod";
import { SET_EFFORT } from "../constants/exercise-effort.js";

export const exerciseSetBodySchema = z.object({
  weightKg: z.number().min(0).max(9_999.99),
  reps: z.number().int().min(1).max(2_147_483_647),
  effort: z.enum(SET_EFFORT),
});

export const createExerciseWithSetsBody = z.object({
  params: z.object({
    workoutId: z.coerce.number().int().positive().max(2_147_483_647),
  }),
  body: z.object({
    title: z.string().trim().min(1),
    videoUrls: z.array(z.url()).optional(),
    sets: z.array(exerciseSetBodySchema),
  }),
});

export const exerciseParamsSchema = z.object({
  workoutId: z.coerce.number().int().positive().max(2_147_483_647),
  exerciseId: z.coerce.number().int().positive().max(2_147_483_647),
});

export const updateExerciseSchema = z.object({
  params: exerciseParamsSchema,
  body: z
    .object({
      title: z.string().trim().min(1).optional(),
      videoUrls: z.array(z.url()).optional(),
    })
    .refine(
      (body) => Object.values(body).some((value) => value !== undefined),
      { message: "Provide at least one field to update" },
    ),
});

export const deleteExerciseSchema = z.object({
  params: exerciseParamsSchema,
});

export const reorderExercisesSchema = z.object({
  params: exerciseParamsSchema.pick({ workoutId: true }),
  body: z.object({
    exerciseIds: z
      .array(z.number().int().positive().max(2_147_483_647))
      .refine((ids) => new Set(ids).size === ids.length, {
        message: "Exercise IDs must be unique",
      }),
  }),
});
