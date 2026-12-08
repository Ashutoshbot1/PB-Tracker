import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app.error.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const isInstanceOfAppError = err instanceof AppError;

  const statusCode = isInstanceOfAppError ? err.statusCode : 500;
  const details = isInstanceOfAppError ? err.details : undefined;
  const responseMessage = isInstanceOfAppError
    ? err.message
    : "Internal Server Error";

  res.status(statusCode).json({
    message: responseMessage,
    ...(details !== undefined ? { errors: details } : {}),
  });
};
