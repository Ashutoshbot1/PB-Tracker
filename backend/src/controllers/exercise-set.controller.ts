import type { Request, Response } from "express";
import {
  addExerciseSet as addExerciseSetService,
  deleteExerciseSetById as deleteExerciseSetByIdService,
} from "../services/excercise-set.service.js";
import type { ExcerciseSetBodyWithoutExcerciseId } from "../types/excercise-set.type.js";

export const deleteExerciseSetById = async (_req: Request, res: Response) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId, setId } = res.locals.validatedParams;
  await deleteExerciseSetByIdService(userId, workoutId, exerciseId, setId);

  res.status(204).end();
};

export const addExerciseSet = async (
  req: Request<unknown, unknown, ExcerciseSetBodyWithoutExcerciseId>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId } = res.locals.validatedParams;
  const set = await addExerciseSetService(userId, workoutId, exerciseId, req.body);

  res.status(201).json({
    status: "ok",
    message: "Exercise set added successfully!",
    data: set,
  });
};
