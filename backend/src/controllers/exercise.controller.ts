import {
  addExerciseWithSetsByWorkoutId,
  getExercisesByWorkoutId as getExercisesByWorkoutIdService,
} from "../services/exercise.service.js";
import type { Request, Response } from "express";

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
