import { pool } from "../config/db.js";
import type { GoogleSignupUserBody } from "../types/auth.type.js";

export const findUserByGoogleSubs = async (
  googleSub: string,
): Promise<{ id: number } | null> => {
  const { rows } = await pool.query(
    `SELECT id FROM users WHERE google_sub = $1`,
    [googleSub],
  );

  return rows[0] ?? null;
};

export const createUserByGoogleSub = async (
  userInfo: GoogleSignupUserBody,
): Promise<{ id: number } | null> => {
  const { name, email, picture, sub } = userInfo;

  const { rows } = await pool.query(
    `INSERT INTO users(name, profile_picture, email, google_sub) VALUES ($1, $2, $3, $4) ON CONFLICT (google_sub) DO NOTHING RETURNING id `,
    [name, picture, email, sub],
  );

  return rows[0] ?? null;
};
