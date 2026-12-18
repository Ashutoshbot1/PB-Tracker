import Router from "express";
import {
  getUserWithWorkouts,
  listUsers,
} from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validateWithZod } from "../middlewares/validation.middleware.js";
import { getUserSchema } from "../schemas/user.schema.js";

const router = Router();

// Signed-in users only: these show names and photos.
router.get("/", requireAuth, listUsers);
router.get(
  "/:id",
  requireAuth,
  validateWithZod(getUserSchema),
  getUserWithWorkouts,
);

export default router;
