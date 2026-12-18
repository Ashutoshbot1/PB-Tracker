import Router from "express";
import {
  getCurrentUser,
  getCurrentUserStats,
  googleAuthVerifiction,
  logout,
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
router.get("/me/stats", requireAuth, getCurrentUserStats);

router.post("/logout", logout);
export default router;
