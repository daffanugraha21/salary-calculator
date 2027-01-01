import type { Payroll } from "@/types/payroll";

export const PAYROLL_STORAGE_KEY = "salary-calculator-v1";

export const DEFAULT_PAYROLL: Payroll = {
  closingDay: 25,
  payday: 1,
  workingDays: 5,
  hoursPerDay: 8,
  dailyRate: 150000,
  trainingEnabled: false,
  trainingDays: 0,
  trainingRate: 50000,
  bonusEnabled: false,
  bonus: 0,
  deductions: [{ id: 1, label: "Potongan lainnya", amount: 0 }],
  attendanceMode: "manual",
  attendance: 22,
  selectedDates: [],
};

export const WORKING_DAY_OPTIONS = [5, 6, 7] as const;
