import { Router } from "express";
import {
  healthCheck,
  healthReadiness,
} from "../controllers/health.controller.js";

const router = Router();

router.get("/", healthCheck);
router.get("/ready", healthReadiness);

export default router;
