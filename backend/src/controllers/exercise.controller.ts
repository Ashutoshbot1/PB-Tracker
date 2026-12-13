import { getExercisesByWorkoutId as getExercisesByWorkoutIdService } from "../services/exercise.service.js";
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
