import type { Request, Response } from "express";
import { verifyGoogleIdToken } from "../services/google-auth.service.js";

export const googleAuthVerifiction = async (req: Request, res: Response) => {
  const data = req.body;
  const sub = await verifyGoogleIdToken(data.idToken);
};
