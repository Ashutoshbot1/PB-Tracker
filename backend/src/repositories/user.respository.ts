import { pool } from "../config/db.js";
import type {
  GoogleSignupUserBody,
  PublicUser,
  UserProfile,
  UserStats,
} from "../types/auth.type.js";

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

export const findUserProfileById = async (
  userId: number,
): Promise<UserProfile | null> => {
  const { rows } = await pool.query(
    `SELECT id AS "userId", name, email, profile_picture AS "profilePicture", created_at AS "createdAt"
     FROM users WHERE id = $1`,
    [userId],
  );

  return rows[0] ?? null;
};

export const findUserStatsById = async (userId: number): Promise<UserStats> => {
  // Counts come back from pg as strings (bigint / numeric), so cast here.
  const { rows } = await pool.query(
    `SELECT
       (SELECT count(*) FROM workouts w WHERE w.user_id = $1)::int AS "workouts",
       (SELECT count(*) FROM workouts w WHERE w.user_id = $1 AND w.is_public)::int AS "sharedWorkouts",
       (SELECT count(*) FROM exercises e JOIN workouts w ON w.id = e.workout_id
         WHERE w.user_id = $1)::int AS "exercises",
       (SELECT count(*) FROM exercise_sets s JOIN exercises e ON e.id = s.exercise_id
         JOIN workouts w ON w.id = e.workout_id WHERE w.user_id = $1)::int AS "sets",
       (SELECT coalesce(sum(s.weight_kg * s.reps), 0) FROM exercise_sets s
         JOIN exercises e ON e.id = s.exercise_id JOIN workouts w ON w.id = e.workout_id
         WHERE w.user_id = $1)::float8 AS "volumeKg"`,
    [userId],
  );

  return rows[0];
};

/** Every lifter, most active first. Capped until search and paging exist. */
export const findPublicUsers = async (limit = 200): Promise<PublicUser[]> => {
  const { rows } = await pool.query<PublicUser>(
    // emailHash lets the app match someone who types a full email address
    // without ever sending anyone's email to other users.
    `SELECT u.id, u.name, u.profile_picture AS "profilePicture", u.created_at AS "createdAt",
            count(w.id)::int AS "workouts",
            CASE WHEN u.email IS NULL THEN NULL
                 ELSE encode(sha256(convert_to(lower(trim(u.email)), 'UTF8')), 'hex') END AS "emailHash"
     FROM users u
     LEFT JOIN workouts w ON w.user_id = u.id
     GROUP BY u.id
     ORDER BY count(w.id) DESC, u.id
     LIMIT $1`,
    [limit],
  );

  return rows;
};

export const findPublicUserById = async (
  userId: number,
): Promise<PublicUser | null> => {
  const { rows } = await pool.query<PublicUser>(
    `SELECT u.id, u.name, u.profile_picture AS "profilePicture", u.created_at AS "createdAt",
            (SELECT count(*) FROM workouts w WHERE w.user_id = u.id)::int AS "workouts"
     FROM users u WHERE u.id = $1`,
    [userId],
  );

  return rows[0] ?? null;
};
