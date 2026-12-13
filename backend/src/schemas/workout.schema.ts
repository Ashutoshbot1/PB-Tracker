import { z } from "zod";

export const createWorkoutSchema = z.object({
  body: z.object({
    isPublic: z.boolean().default(false),
    title: z.string().trim().min(1),
    description: z.string().optional(),
  }),
});

export const getWorkoutSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive().max(2_147_483_647),
  }),
});
