import type { Request, Response } from "express";
import { deleteExerciseSetById as deleteExerciseSetByIdService } from "../services/excercise-set.service.js";

export const deleteExerciseSetById = async (_req: Request, res: Response) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId, setId } = res.locals.validatedParams;
  await deleteExerciseSetByIdService(userId, workoutId, exerciseId, setId);

  res.status(204).end();
};
