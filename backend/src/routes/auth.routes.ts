import Router from "express";
import { googleAuthVerifiction } from "../controllers/auth.controller.js";

const router = Router();

router.post("/google", googleAuthVerifiction);

export default router;
