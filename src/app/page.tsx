import { Suspense } from "react";
import { connection } from "next/server";
import { SalaryDashboard } from "@/components/payroll/SalaryDashboard";

async function RequestTimeDashboard() {
  await connection();
  return <SalaryDashboard initialDate={new Date().toISOString()} />;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <RequestTimeDashboard />
    </Suspense>
  );
}
