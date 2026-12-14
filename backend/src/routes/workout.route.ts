import { Router } from "express";
import {
  createWorkout,
  getWorkoutByIdForViewer,
  getWorkoutsByUserId,
} from "../controllers/workout.controller.js";
import { validateWithZod } from "../middlewares/validation.middleware.js";
import {
  createWorkoutSchema,
  getWorkoutSchema,
} from "../schemas/workout.schema.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { createExerciseWithSetsBody } from "../schemas/exercise.schema.js";
import { addExcerciseWithSets } from "../controllers/exercise.controller.js";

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

export default router;
