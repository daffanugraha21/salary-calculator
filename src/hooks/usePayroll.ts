"use client";

import { useCallback, useMemo } from "react";
import { DEFAULT_PAYROLL, PAYROLL_STORAGE_KEY } from "@/constants/payroll";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { calculatePayroll } from "@/lib/calculations/payroll";
import { parsePayrollSnapshot } from "@/lib/storage";
import type { Payroll } from "@/types/payroll";

export function usePayroll(today: Date) {
  const [payroll, setPayroll] = useSessionStorage(
    PAYROLL_STORAGE_KEY,
    DEFAULT_PAYROLL,
    parsePayrollSnapshot,
  );
  const summary = useMemo(() => calculatePayroll(payroll, today), [payroll, today]);

  const update = useCallback(
    <K extends keyof Payroll>(key: K, value: Payroll[K]) => {
      setPayroll((current) => ({ ...current, [key]: value }));
    },
    [setPayroll],
  );

  return { payroll, summary, update };
}
