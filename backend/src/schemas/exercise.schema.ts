import { number, z } from "zod";
import { SET_EFFORT } from "../constants/exercise-effort.js";

export const createExerciseWithSetsBody = z.object({
  params: z.object({
    workoutId: z.coerce.number().int().positive(),
  }),
  body: z.object({
    title: z.string().trim().min(1),
    sets: z.object({
      weightKg: number().positive().min(1),
      reps: number().int().positive().min(1),
      effort: z.enum(SET_EFFORT),
    }),
  }),
});
