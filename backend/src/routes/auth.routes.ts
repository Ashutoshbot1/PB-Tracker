import Router from "express";
import {
  getCurrentUser,
  googleAuthVerifiction,
} from "../controllers/auth.controller.js";
import { validateWithZod } from "../middlewares/validation.middleware.js";
import { googleAuthSchema } from "../schemas/auth.schema.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/google",
  validateWithZod(googleAuthSchema),
  googleAuthVerifiction,
);

router.get("/me", requireAuth, getCurrentUser);

export default router;
