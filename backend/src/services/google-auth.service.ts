import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env.js";
import type { GoogleSignupUserBody } from "../types/auth.type.js";
import {
  createUserByGoogleSub,
  findUserByGoogleSubs,
} from "../repositories/user.respository.js";

const googleClient = new OAuth2Client();

export const verifyGoogleIdToken = async (idToken: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { name, email, picture, sub } = payload || {};

  if (!sub) {
    throw new Error("Sub is not present");
  }

  return { name, email, picture, sub };
};

export const resolveGoogleUserId = async (
  user: GoogleSignupUserBody,
): Promise<number> => {
  let existingUser = await findUserByGoogleSubs(user.sub);

  if (existingUser) {
    return existingUser.id;
  }

  const newUser = await createUserByGoogleSub(user);

  if (newUser) {
    return newUser.id;
  }

  existingUser = await findUserByGoogleSubs(user.sub);

  if (existingUser) {
    return existingUser.id;
  }

  throw new Error("Could not resolve user after Google sign-in");
};
