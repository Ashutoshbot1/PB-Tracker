import type { Request, Response } from "express";
import {
  findPublicUserById,
  findPublicUsers,
} from "../repositories/user.respository.js";
import { findPublicWorkoutsByUserId } from "../repositories/workout.repository.js";
import { NotFoundError } from "../errors/not-found.error.js";

export const listUsers = async (_req: Request, res: Response) => {
  const users = await findPublicUsers();

  res.status(200).json(users);
};

/** A lifter and their shared workouts. Private workouts are never included. */
export const getUserWithWorkouts = async (_req: Request, res: Response) => {
  const userId = res.locals.validatedParams.id;
  const user = await findPublicUserById(userId);
  if (!user) throw new NotFoundError("User not found");

  const workouts = await findPublicWorkoutsByUserId(userId);

  res.status(200).json({ user, workouts });
};
