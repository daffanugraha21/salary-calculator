import { toDateKey } from "@/lib/calculations/dates";

export function countScheduledWorkdays(
  start: Date,
  end: Date,
  workingDaysPerWeek: number,
): number {
  let weekdays = 0;
  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    if (date.getDay() !== 0 && date.getDay() !== 6) weekdays += 1;
  }

  return workingDaysPerWeek === 5
    ? weekdays
    : Math.round((weekdays * workingDaysPerWeek) / 5);
}

export function isScheduledWeekday(date: Date, workingDaysPerWeek: number): boolean {
  const weekday = date.getDay();
  return (
    workingDaysPerWeek === 7 ||
    (workingDaysPerWeek === 6 && weekday !== 0) ||
    (workingDaysPerWeek === 5 && weekday !== 0 && weekday !== 6)
  );
}

export function getWorkingDatesInRange(
  startKey: string,
  endKey: string,
  workingDaysPerWeek: number,
): string[] {
  const first = new Date(`${startKey}T00:00:00`);
  const last = new Date(`${endKey}T00:00:00`);
  const start = first <= last ? first : last;
  const end = first <= last ? last : first;
  const dates: string[] = [];

  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    if (isScheduledWeekday(date, workingDaysPerWeek)) dates.push(toDateKey(date));
  }

  return dates;
}

export function getAttendanceCount(
  mode: "manual" | "calendar",
  manualAttendance: number,
  selectedDates: string[],
): number {
  return mode === "calendar" ? selectedDates.length : manualAttendance;
}
