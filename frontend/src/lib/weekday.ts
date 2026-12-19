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
