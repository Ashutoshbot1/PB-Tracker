import type { Request, Response } from "express";
import {
  verifyGoogleIdToken,
  resolveGoogleUserId,
} from "../services/google-auth.service.js";
import {
  createSession,
  deleteSession,
  SESSION_TTL_SECONDS,
} from "../services/session.service.js";
import {
  findUserProfileById,
  findUserStatsById,
} from "../repositories/user.respository.js";
import { UnauthorizedError } from "../errors/unauthorized.error.js";

export const googleAuthVerifiction = async (req: Request, res: Response) => {
  const { idToken } = req.body;
  const userInfo = await verifyGoogleIdToken(idToken);
  const userId = await resolveGoogleUserId(userInfo);
  const sessionToken = await createSession(userId);

  res.cookie("sessionToken", sessionToken, {
    maxAge: SESSION_TTL_SECONDS * 1000,
    httpOnly: true,
    sameSite: "lax",
  });
  res.status(200).json({ success: true });
};

export const getCurrentUser = async (_req: Request, res: Response) => {
  const profile = await findUserProfileById(Number(res.locals.userId));
  // A session for a user that no longer exists is not a valid sign-in.
  if (!profile) throw new UnauthorizedError();

  res.status(200).json(profile);
};

export const getCurrentUserStats = async (_req: Request, res: Response) => {
  const stats = await findUserStatsById(Number(res.locals.userId));

  res.status(200).json(stats);
};

export const logout = async (req: Request, res: Response) => {
  const sessionToken = req.cookies.sessionToken;

  if (sessionToken && typeof sessionToken === "string")
    await deleteSession(sessionToken);

  res.clearCookie("sessionToken");
  res.status(204).end();
};
