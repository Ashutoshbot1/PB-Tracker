import { AppError } from "./app.error.js";

export class BadRequestError extends AppError {
  constructor(message: string = "Bad Request", details?: unknown) {
    super(message, 400, details);
  }
}
