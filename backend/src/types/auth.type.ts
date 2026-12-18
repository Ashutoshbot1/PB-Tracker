export interface GoogleSignupUserBody {
  name?: string;
  picture?: string;
  email?: string;
  sub: string;
}

/** The signed-in user's own profile, as stored at Google sign-in. */
export interface UserProfile {
  userId: number;
  name: string | null;
  email: string | null;
  profilePicture: string | null;
  createdAt: Date;
}

/** Totals across all of the signed-in user's workouts. */
export interface UserStats {
  workouts: number;
  sharedWorkouts: number;
  exercises: number;
  sets: number;
  /** Sum of weight × reps over every set that has a weight. */
  volumeKg: number;
}

/** What other signed-in users can see about a lifter. Never includes email. */
export interface PublicUser {
  id: number;
  name: string | null;
  profilePicture: string | null;
  workouts: number;
  createdAt: Date;
  /** sha256 of the lowercased email, only in the /users list. */
  emailHash?: string | null;
}
