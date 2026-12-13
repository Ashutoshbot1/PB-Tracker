import type { Request, Response } from "express";
import {
  createWorkout as createWorkoutService,
  getWorkoutsByUserId as getWorkoutsByUserIdService,
} from "../services/workout.service.js";
import type { CreateWorkoutBody } from "../types/workout.type.js";

export const createWorkout = async (
  req: Request<unknown, unknown, CreateWorkoutBody>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { isPublic, title, description } = req.body;

  const createdWorkout = await createWorkoutService({
    userId,
    isPublic,
    title,
    description,
  });

  res.status(201).json({
    status: "ok",
    message: "Workout created successfully!",
    data: createdWorkout,
  });
};

export const getWorkoutsByUserId = async (_req: Request, res: Response) => {
  const userId = res.locals.userId;
  const workouts = await getWorkoutsByUserIdService(userId);

  res.status(200).json({
    status: "ok",
    message: "Workouts found successfully!",
    data: workouts,
  });
};
