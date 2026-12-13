import type { Request, Response } from "express";
import {
  verifyGoogleIdToken,
  resolveGoogleUserId,
} from "../services/google-auth.service.js";
import { createSession, deleteSession } from "../services/session.service.js";

export const googleAuthVerifiction = async (req: Request, res: Response) => {
  const { idToken } = req.body;
  const userInfo = await verifyGoogleIdToken(idToken);
  const userId = await resolveGoogleUserId(userInfo);
  const sessionToken = await createSession(userId);

  res.cookie("sessionToken", sessionToken, {
    maxAge: 3600 * 1000,
    httpOnly: true,
    sameSite: "lax",
  });
  res.status(200).json({ success: true });
};

export const getCurrentUser = async (_req: Request, res: Response) => {
  const userId = res.locals.userId;

  res.status(200).json({
    userId,
  });
};

export const logout = async (req: Request, res: Response) => {
  const sessionToken = req.cookies.sessionToken;

  if (sessionToken && typeof sessionToken === "string")
    await deleteSession(sessionToken);

  res.clearCookie("sessionToken");
  res.status(204).end();
};
