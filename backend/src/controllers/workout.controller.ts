import type { Request, Response } from "express";
import {
  createWorkout as createWorkoutService,
  getWorkoutsByUserId as getWorkoutsByUserIdService,
  getWorkoutByIdForViewer as getWorkoutByIdForViewerService,
  updateWorkoutByWorkoutId as updateWorkoutByWorkoutIdService,
  deleteWorkoutByWorkoutId as deleteWorkoutByWorkoutIdService,
} from "../services/workout.service.js";
import type {
  CreatedWorkout,
  CreateWorkoutBody,
} from "../types/workout.type.js";
import { NotFoundError } from "../errors/not-found.error.js";

export const createWorkout = async (
  req: Request<unknown, unknown, CreateWorkoutBody>,
  res: Response,
) => {
  const userId = res.locals.userId;
  const { isPublic, title, description, day } = req.body;

  const createdWorkout = await createWorkoutService({
    userId,
    isPublic,
    title,
    description,
    day,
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

export const getWorkoutByIdForViewer = async (_req: Request, res: Response) => {
  const userId = res.locals.userId;
  const workoutId = res.locals.validatedParams.id;

  const workout = await getWorkoutByIdForViewerService(workoutId, userId);

  if (!workout) {
    throw new NotFoundError("Workout not found");
  }

  res.status(200).json({
    status: "ok",
    message: "Workout found successfully!",
    data: workout,
  });
};

export const updateWorkoutByWorkoutId = async (req: Request, res: Response) => {
  const userId = res.locals.userId;
  const workoutId = res.locals.validatedParams.workoutId;
  const body = req.body;
  const updatedWorkout = await updateWorkoutByWorkoutIdService(
    userId,
    workoutId,
    body,
  );

  res.status(200).json({
    status: "ok",
    message: "Workout updated successfully!",
    data: updatedWorkout,
  });
};

export const deleteWorkoutByWorkoutId = async (req: Request, res: Response) => {
  const userId = res.locals.userId;
  const workoutId = res.locals.validatedParams.workoutId;
  await deleteWorkoutByWorkoutIdService(userId, workoutId);

  res.status(204).end();
};
