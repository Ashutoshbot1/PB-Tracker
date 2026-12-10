import { pool } from "../config/db.js";

export const findUserByGoogleSubs = async (
  googleSub: string,
): Promise<{ id: number } | null> => {
  const { rows } = await pool.query(
    `SELECT id FROM users WHERE google_sub = $1`,
    [googleSub],
  );

  return rows[0] ?? null;
};
