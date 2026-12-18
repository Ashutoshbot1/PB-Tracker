import type { Request, Response } from "express";
import {
  addExerciseSet as addExerciseSetService,
  deleteExerciseSetById as deleteExerciseSetByIdService,
  reorderExerciseSets as reorderExerciseSetsService,
  updateExerciseSetById as updateExerciseSetByIdService,
} from "../services/excercise-set.service.js";
import type {
  ExcerciseSetBodyWithoutExcerciseId,
  UpdateExerciseSetBody,
} from "../types/excercise-set.type.js";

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

export const updateExerciseSetById = async (
  req: Request<unknown, unknown, UpdateExerciseSetBody>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId, setId } = res.locals.validatedParams;
  const set = await updateExerciseSetByIdService(
    userId,
    workoutId,
    exerciseId,
    setId,
    req.body,
  );

  res.status(200).json({
    status: "ok",
    message: "Exercise set updated successfully!",
    data: set,
  });
};

export const reorderExerciseSets = async (
  req: Request<unknown, unknown, { setIds: number[] }>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId } = res.locals.validatedParams;
  await reorderExerciseSetsService(userId, workoutId, exerciseId, req.body.setIds);

  res.status(204).end();
};
