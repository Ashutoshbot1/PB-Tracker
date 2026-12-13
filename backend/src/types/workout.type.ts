export interface CreateWorkoutBody {
  isPublic: boolean;
  title: string;
  description?: string;
}

export interface InsertWorkoutData extends CreateWorkoutBody {
  userId: number;
}

export interface CreatedWorkoutResponse {
  id: number;
  userId: number;
  isPublic: boolean;
  title: string;
  description: string | null;
}
