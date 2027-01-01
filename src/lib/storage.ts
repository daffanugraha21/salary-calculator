import { DEFAULT_PAYROLL } from "@/constants/payroll";
import type { Deduction, Payroll } from "@/types/payroll";

const SESSION_STORAGE_EVENT = "salary-calculator:session-storage-change";
const inMemorySnapshots = new Map<string, string>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numericValue(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function nonNegativeValue(value: unknown, fallback: number): number {
  return Math.max(0, numericValue(value, fallback));
}

function dateKeyIsValid(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function parseDeduction(value: unknown, index: number): Deduction | null {
  if (!isRecord(value)) return null;

  return {
    id: numericValue(value.id, index + 1),
    label: typeof value.label === "string" ? value.label : "Potongan baru",
    amount: nonNegativeValue(value.amount, 0),
  };
}

export function parsePayrollSnapshot(snapshot: string): Payroll {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!isRecord(parsed)) return DEFAULT_PAYROLL;

    const deductions = Array.isArray(parsed.deductions)
      ? parsed.deductions
          .map(parseDeduction)
          .filter((deduction): deduction is Deduction => deduction !== null)
      : DEFAULT_PAYROLL.deductions;

    return {
      closingDay: Math.min(
        31,
        Math.max(1, numericValue(parsed.closingDay, DEFAULT_PAYROLL.closingDay)),
      ),
      payday: Math.min(
        31,
        Math.max(1, numericValue(parsed.payday, DEFAULT_PAYROLL.payday)),
      ),
      workingDays: [5, 6, 7].includes(Number(parsed.workingDays))
        ? Number(parsed.workingDays)
        : DEFAULT_PAYROLL.workingDays,
      hoursPerDay: nonNegativeValue(
        parsed.hoursPerDay,
        DEFAULT_PAYROLL.hoursPerDay,
      ),
      dailyRate: nonNegativeValue(parsed.dailyRate, DEFAULT_PAYROLL.dailyRate),
      trainingEnabled:
        typeof parsed.trainingEnabled === "boolean"
          ? parsed.trainingEnabled
          : DEFAULT_PAYROLL.trainingEnabled,
      trainingDays: nonNegativeValue(
        parsed.trainingDays,
        DEFAULT_PAYROLL.trainingDays,
      ),
      trainingRate: nonNegativeValue(
        parsed.trainingRate,
        DEFAULT_PAYROLL.trainingRate,
      ),
      bonusEnabled:
        typeof parsed.bonusEnabled === "boolean"
          ? parsed.bonusEnabled
          : DEFAULT_PAYROLL.bonusEnabled,
      bonus: nonNegativeValue(parsed.bonus, DEFAULT_PAYROLL.bonus),
      deductions,
      attendanceMode:
        parsed.attendanceMode === "calendar" ? "calendar" : "manual",
      attendance: nonNegativeValue(
        parsed.attendance,
        DEFAULT_PAYROLL.attendance,
      ),
      selectedDates: Array.isArray(parsed.selectedDates)
        ? parsed.selectedDates.filter(
            (date): date is string => dateKeyIsValid(date),
          )
        : [],
    };
  } catch {
    return DEFAULT_PAYROLL;
  }
}

export function getSessionSnapshot(key: string, fallback: string): string {
  try {
    return (
      window.sessionStorage.getItem(key) ??
      inMemorySnapshots.get(key) ??
      fallback
    );
  } catch {
    return inMemorySnapshots.get(key) ?? fallback;
  }
}

export function subscribeToSessionStorage(onChange: () => void): () => void {
  window.addEventListener(SESSION_STORAGE_EVENT, onChange);
  return () => window.removeEventListener(SESSION_STORAGE_EVENT, onChange);
}

export function writeSessionSnapshot(key: string, snapshot: string): void {
  inMemorySnapshots.set(key, snapshot);
  try {
    window.sessionStorage.setItem(key, snapshot);
  } catch {
    // Keep in-memory interaction available when browser storage is blocked.
  }
  window.dispatchEvent(new Event(SESSION_STORAGE_EVENT));
}

