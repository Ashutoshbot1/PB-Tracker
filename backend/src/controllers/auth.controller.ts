import type { Request, Response } from "express";
import {
  verifyGoogleIdToken,
  resolveGoogleUserId,
} from "../services/google-auth.service.js";

export const googleAuthVerifiction = async (req: Request, res: Response) => {
  const { idToken } = req.body;
  const userInfo = await verifyGoogleIdToken(idToken);
  const userId = await resolveGoogleUserId(userInfo);
};
