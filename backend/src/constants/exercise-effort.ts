export const SET_EFFORT = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
  VERY_HARD: "very_hard",
} as const;

export type ExerciseEffort =
  (typeof SET_EFFORT)[keyof typeof SET_EFFORT];
