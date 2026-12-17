import type { WorkoutExerciseWithSets } from "./exercise.type.js";

export interface CreateWorkoutBody {
  isPublic: boolean;
  title: string;
  description?: string;
}

export interface UpdateWorkoutBody {
  isPublic?: boolean;
  title?: string;
  description?: string;
}

export interface InsertWorkoutData extends CreateWorkoutBody {
  userId: number;
}

export interface CreatedWorkout {
  id: number;
  userId: number;
  isPublic: boolean;
  title: string;
  description: string | null;
  createdAt: Date;
}

export interface WorkoutDetail extends CreatedWorkout {
  exercises: WorkoutExerciseWithSets[];
}
