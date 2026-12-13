import express from "express";
import healthRouter from "./routes/health.route.js";
import authRouter from "./routes/auth.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";

const app = express();

// Middlewares
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/health", healthRouter);
app.use("/auth", authRouter);

// Error handler
app.use(errorHandler);

export default app;
