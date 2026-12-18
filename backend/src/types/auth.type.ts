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
