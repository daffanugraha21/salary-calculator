export type Deduction = {
  id: number;
  label: string;
  amount: number;
};

export type AttendanceMode = "manual" | "calendar";

export type Payroll = {
  closingDay: number;
  payday: number;
  workingDays: number;
  hoursPerDay: number;
  dailyRate: number;
  trainingEnabled: boolean;
  trainingDays: number;
  trainingRate: number;
  bonusEnabled: boolean;
  bonus: number;
  deductions: Deduction[];
  attendanceMode: AttendanceMode;
  attendance: number;
  selectedDates: string[];
};

export type PayrollUpdater = <K extends keyof Payroll>(
  key: K,
  value: Payroll[K],
) => void;
