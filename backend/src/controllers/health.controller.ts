import type { Request, Response } from "express";
import { pool } from "../config/db.js";
import { redisClient } from "../config/redis.js";

export const healthCheck = (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    message: "Api is healthy",
  });
};

export const healthReadiness = async (_req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1");
    if (!redisClient.isReady) {
      throw new Error("Redis is not ready");
    }
    res.status(200).json({
      status: "ready",
      message: "Server is ready!",
    });
  } catch (error) {
    res.status(503).json({
      status: "not_ready",
      message: "Server is not ready!",
    });
  }
};
