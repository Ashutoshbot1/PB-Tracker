import { z } from "zod";
import { WEEKDAYS } from "../types/workout.type.js";

const weekdaySchema = z.enum(WEEKDAYS).nullable();

export const createWorkoutSchema = z.object({
  body: z.object({
    isPublic: z.boolean().default(false),
    title: z.string().trim().min(1),
    description: z.string().optional(),
    day: weekdaySchema.optional(),
  }),
});

export const getWorkoutSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive().max(2_147_483_647),
  }),
});

export const updateWorkoutSchema = z.object({
  params: z.object({
    workoutId: z.coerce.number().int().positive().max(2_147_483_647),
  }),
  body: z
    .object({
      title: z.string().trim().min(1).optional(),
      description: z.string().trim().min(1).optional(),
      isPublic: z.boolean().optional(),
      day: weekdaySchema.optional(),
    })
    .refine(
      (body) => Object.values(body).some((value) => value !== undefined),
      { message: "Provide at least one field to update" },
    ),
});

export const deleteWorkoutSchema = z.object({
  params: z.object({
    workoutId: z.coerce.number().int().positive().max(2_147_483_647),
  }),
});
