/** Weekdays a workout can be planned for. Values match the API. */
export const WEEKDAYS = [
  { value: "monday", long: "Monday", short: "Mon" },
  { value: "tuesday", long: "Tuesday", short: "Tue" },
  { value: "wednesday", long: "Wednesday", short: "Wed" },
  { value: "thursday", long: "Thursday", short: "Thu" },
  { value: "friday", long: "Friday", short: "Fri" },
  { value: "saturday", long: "Saturday", short: "Sat" },
  { value: "sunday", long: "Sunday", short: "Sun" },
] as const;

export type Weekday = (typeof WEEKDAYS)[number]["value"];

export function isWeekday(value: unknown): value is Weekday {
  return WEEKDAYS.some((day) => day.value === value);
}

export function weekdayName(day: string | null | undefined): string | null {
  return WEEKDAYS.find((d) => d.value === day)?.long ?? null;
}

/**
 * Orders workouts Monday to Sunday. Workouts without a day come after all the
 * planned ones. Within a day, and among those without one, the newest is last.
 */
export function compareByWeekday(
  a: { id: number; day?: Weekday | null },
  b: { id: number; day?: Weekday | null },
): number {
  const rank = (day?: Weekday | null) => {
    const index = WEEKDAYS.findIndex((d) => d.value === day);
    return index === -1 ? WEEKDAYS.length : index;
  };
  return rank(a.day) - rank(b.day) || a.id - b.id;
}
