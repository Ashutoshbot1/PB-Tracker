import { number, z } from "zod";
import { SET_EFFORT } from "../constants/exercise-effort.js";

export const createExerciseWithSetsBody = z.object({
  params: z.object({
    workoutId: z.coerce.number().int().positive().max(2_147_483_647),
  }),
  body: z.object({
    title: z.string().trim().min(1),
    videoUrls: z.array(z.url()).optional(),
    sets: z.array(
      z.object({
        weightKg: number().min(0).max(9_999.99),
        reps: number().int().min(1).max(2_147_483_647),
        effort: z.enum(SET_EFFORT),
      }),
    ),
  }),
});
