import type { Payroll } from "@/types/payroll";
import { countScheduledWorkdays } from "@/lib/calculations/attendance";
import { getPayrollPeriod } from "@/lib/calculations/dates";

export type PayrollSummary = {
  period: ReturnType<typeof getPayrollPeriod>;
  scheduledDays: number;
  attendance: number;
  gross: number;
  deductions: number;
  net: number;
  averagePerDay: number;
  averagePerHour: number;
};

export function calculatePayroll(payroll: Payroll, today: Date): PayrollSummary {
  const period = getPayrollPeriod(today, payroll.closingDay);
  const scheduledDays = countScheduledWorkdays(
    period.start,
    period.end,
    payroll.workingDays,
  );
  const attendance =
    payroll.attendanceMode === "calendar"
      ? payroll.selectedDates.length
      : payroll.attendance;
  const gross =
    attendance * payroll.dailyRate +
    (payroll.trainingEnabled ? payroll.trainingDays * payroll.trainingRate : 0) +
    (payroll.bonusEnabled ? payroll.bonus : 0);
  const deductions = payroll.deductions.reduce(
    (total, deduction) => total + (Number(deduction.amount) || 0),
    0,
  );
  const net = gross - deductions;

  return {
    period,
    scheduledDays,
    attendance,
    gross,
    deductions,
    net,
    averagePerDay: attendance ? net / attendance : 0,
    averagePerHour:
      attendance && payroll.hoursPerDay
        ? net / (attendance * payroll.hoursPerDay)
        : 0,
  };
}
