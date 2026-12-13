export interface WorkoutExercise {
  id: number;
  workoutId: number;
  title: string;
  position: number;
  videoUrls: string[] | null;
}
