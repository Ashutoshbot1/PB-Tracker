import { NextFunction, Request, Response } from "express";
import { getSessionUserId } from "../services/session.service.js";
import { UnauthorizedError } from "../errors/unauthorized.error.js";

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const sessionToken = req.cookies.sessionToken;
  if (!sessionToken || typeof sessionToken !== "string") {
    throw new UnauthorizedError();
  }

  const userId = await getSessionUserId(sessionToken);
  if (!userId) {
    throw new UnauthorizedError();
  }

  res.locals.userId = userId;
  next();
};
