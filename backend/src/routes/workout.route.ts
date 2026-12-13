import { Router } from "express";
import {
  createWorkout,
  getWorkoutsByUserId,
} from "../controllers/workout.controller.js";
import { validateWithZod } from "../middlewares/validation.middleware.js";
import { createWorkoutSchema } from "../schemas/workout.schema.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  validateWithZod(createWorkoutSchema),
  createWorkout,
);

router.get("/", requireAuth, getWorkoutsByUserId);

export default router;
