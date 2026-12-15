import { Router } from "express";
import {
  createWorkout,
  deleteWorkoutByWorkoutId,
  getWorkoutByIdForViewer,
  getWorkoutsByUserId,
  updateWorkoutByWorkoutId,
} from "../controllers/workout.controller.js";
import { validateWithZod } from "../middlewares/validation.middleware.js";
import {
  createWorkoutSchema,
  deleteWorkoutSchema,
  getWorkoutSchema,
  updateWorkoutSchema,
} from "../schemas/workout.schema.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { createExerciseWithSetsBody } from "../schemas/exercise.schema.js";
import { addExcerciseWithSets } from "../controllers/exercise.controller.js";
import { verify } from "node:crypto";

const router = Router();

router.post(
  "/",
  requireAuth,
  validateWithZod(createWorkoutSchema),
  createWorkout,
);

router.post(
  "/:workoutId/exercises",
  requireAuth,
  validateWithZod(createExerciseWithSetsBody),
  addExcerciseWithSets,
);

router.get("/", requireAuth, getWorkoutsByUserId);

router.get(
  "/:id",
  requireAuth,
  validateWithZod(getWorkoutSchema),
  getWorkoutByIdForViewer,
);

router.patch(
  "/:workoutId",
  requireAuth,
  validateWithZod(updateWorkoutSchema),
  updateWorkoutByWorkoutId,
);

router.delete(
  "/:workoutId",
  requireAuth,
  validateWithZod(deleteWorkoutSchema),
  deleteWorkoutByWorkoutId,
);

export default router;
