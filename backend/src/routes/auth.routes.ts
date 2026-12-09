import Router from "express";
import { googleAuthVerifiction } from "../controllers/auth.controller.js";
import { validateWithZod } from "../middlewares/validation.middleware.js";
import { googleAuthSchema } from "../schemas/auth.schema.js";

const router = Router();

router.post(
  "/google",
  validateWithZod(googleAuthSchema),
  googleAuthVerifiction,
);

export default router;
