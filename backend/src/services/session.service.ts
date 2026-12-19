import { randomBytes } from "node:crypto";
import { redisClient } from "../config/redis.js";

/** A sign-in lasts 24 hours from the moment it is made; using the app does not extend it. */
export const SESSION_TTL_SECONDS = 24 * 60 * 60;

export const createSession = async (userId: number): Promise<string> => {
  const sessionToken = randomBytes(32).toString("hex");
  await redisClient.set(`session:${sessionToken}`, String(userId), {
    expiration: { type: "EX", value: SESSION_TTL_SECONDS },
  });

  return sessionToken;
};

export const getSessionUserId = async (
  sessionToken: string,
): Promise<number | null> => {
  const sessionId = await redisClient.get(`session:${sessionToken}`);
  return sessionId ? Number(sessionId) : null;
};

export const deleteSession = async (sessionToken: string): Promise<void> => {
  await redisClient.del(`session:${sessionToken}`);
};
