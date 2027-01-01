export type PayrollPeriod = {
  start: Date;
  end: Date;
};

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function getPayrollPeriod(today: Date, closingDay: number): PayrollPeriod {
  const end = new Date(
    today.getFullYear(),
    today.getMonth(),
    Math.min(closingDay, daysInMonth(today.getFullYear(), today.getMonth())),
  );

  if (today > end) end.setMonth(end.getMonth() + 1);

  const previousMonth = end.getMonth() - 1;
  const start = new Date(
    end.getFullYear(),
    previousMonth,
    Math.min(
      closingDay + 1,
      daysInMonth(end.getFullYear(), previousMonth),
    ),
  );

  return { start, end };
}
