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

const router = Router();

router.post(
  "/",
  requireAuth,
  validateWithZod(createWorkoutSchema),
  createWorkout,
);

router.get("/", requireAuth, getWorkoutsByUserId);

router.get(
  "/:id",
  requireAuth,
  validateWithZod(getWorkoutSchema),
  getWorkoutByIdForViewer,
);

export default router;
