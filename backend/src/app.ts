import express from "express";
import healthRouter from "./routes/health.route.js";
import authRouter from "./routes/auth.routes.js";

const app = express();

// Middlewares
app.use(express.json());

// Routes
app.use("/health", healthRouter);
app.use("/auth", authRouter);

export default app;
