import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app.error.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // If express.json() thwows error because of malformed JSON
  // To idefntify that error, error has type property with value  "entity.parse.failed"
  if (
    err instanceof Error &&
    "type" in err &&
    err.type === "entity.parse.failed"
  ) {
    res.status(400).json({ message: "Invalid JSON body" });
    return;
  }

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
