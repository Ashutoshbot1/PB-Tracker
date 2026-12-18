import { Router } from "express";
import {
  addExerciseSet,
  deleteExerciseSetById,
  reorderExerciseSets,
  updateExerciseSetById,
} from "../controllers/exercise-set.controller.js";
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
import {
  createExerciseSetSchema,
  deleteExerciseSetSchema,
  reorderExerciseSetsSchema,
  updateExerciseSetSchema,
} from "../schemas/exercise-set.schema.js";
import {
  createExerciseWithSetsBody,
  deleteExerciseSchema,
  reorderExercisesSchema,
  updateExerciseSchema,
} from "../schemas/exercise.schema.js";
import {
  addExcerciseWithSets,
  deleteExerciseByExerciseId,
  reorderWorkoutExercises,
  updateExerciseByExerciseId,
} from "../controllers/exercise.controller.js";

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

router.post(
  "/:workoutId/exercises/:exerciseId/sets",
  requireAuth,
  validateWithZod(createExerciseSetSchema),
  addExerciseSet,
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

router.patch(
  "/:workoutId/exercises/order",
  requireAuth,
  validateWithZod(reorderExercisesSchema),
  reorderWorkoutExercises,
);

router.patch(
  "/:workoutId/exercises/:exerciseId",
  requireAuth,
  validateWithZod(updateExerciseSchema),
  updateExerciseByExerciseId,
);

router.patch(
  "/:workoutId/exercises/:exerciseId/sets/order",
  requireAuth,
  validateWithZod(reorderExerciseSetsSchema),
  reorderExerciseSets,
);

router.patch(
  "/:workoutId/exercises/:exerciseId/sets/:setId",
  requireAuth,
  validateWithZod(updateExerciseSetSchema),
  updateExerciseSetById,
);

router.delete(
  "/:workoutId",
  requireAuth,
  validateWithZod(deleteWorkoutSchema),
  deleteWorkoutByWorkoutId,
);

router.delete(
  "/:workoutId/exercises/:exerciseId",
  requireAuth,
  validateWithZod(deleteExerciseSchema),
  deleteExerciseByExerciseId,
);

router.delete(
  "/:workoutId/exercises/:exerciseId/sets/:setId",
  requireAuth,
  validateWithZod(deleteExerciseSetSchema),
  deleteExerciseSetById,
);

export default router;
