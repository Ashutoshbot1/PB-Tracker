import {
  addExerciseWithSetsByWorkoutId,
  deleteExerciseByExerciseId as deleteExerciseByExerciseIdService,
  getExercisesByWorkoutId as getExercisesByWorkoutIdService,
  reorderWorkoutExercises as reorderWorkoutExercisesService,
  updateExerciseByExerciseId as updateExerciseByExerciseIdService,
} from "../services/exercise.service.js";
import type { Request, Response } from "express";
import type { UpdatedExcerciseBody } from "../types/exercise.type.js";

export const getExercisesByWorkoutId = async (_req: Request, res: Response) => {
  const workoutId = res.locals.validatedParams.id;
  const exercises = await getExercisesByWorkoutIdService(workoutId);

  res.status(200).json({
    status: "ok",
    message: "Exercises found successfully!",
    data: exercises,
  });
};

export const addExcerciseWithSets = async (req: Request, res: Response) => {
  const userId = res.locals.userId;
  const workoutId = res.locals.validatedParams.workoutId;
  const body = req.body;

  const excercise = await addExerciseWithSetsByWorkoutId(
    workoutId,
    userId,
    body,
  );

  res.status(201).json({
    status: "ok",
    message: "Excercise created successfully!",
    data: excercise,
  });
};

export const updateExerciseByExerciseId = async (
  req: Request<unknown, unknown, UpdatedExcerciseBody>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId } = res.locals.validatedParams;
  const updatedExercise = await updateExerciseByExerciseIdService(
    userId,
    workoutId,
    exerciseId,
    req.body,
  );

  res.status(200).json({
    status: "ok",
    message: "Exercise updated successfully!",
    data: updatedExercise,
  });
};

export const deleteExerciseByExerciseId = async (_req: Request, res: Response) => {
  const userId = res.locals.userId;
  const { workoutId, exerciseId } = res.locals.validatedParams;
  await deleteExerciseByExerciseIdService(userId, workoutId, exerciseId);

  res.status(204).end();
};

export const reorderWorkoutExercises = async (
  req: Request<unknown, unknown, { exerciseIds: number[] }>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { workoutId } = res.locals.validatedParams;
  await reorderWorkoutExercisesService(userId, workoutId, req.body.exerciseIds);

  res.status(204).end();
};
