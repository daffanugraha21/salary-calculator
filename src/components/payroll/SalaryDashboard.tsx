"use client";

import { useState } from "react";
import { AveragePanel } from "@/components/result/AveragePanel";
import { SummaryCards } from "@/components/result/SummaryCards";
import { AttendancePanel } from "@/components/payroll/AttendancePanel";
import { DeductionsPanel } from "@/components/payroll/DeductionsPanel";
import { EarningsPanel } from "@/components/payroll/EarningsPanel";
import { PayrollSettingsPanel } from "@/components/payroll/PayrollSettingsPanel";
import { usePayroll } from "@/hooks/usePayroll";

function WelcomeBanner() {
  return (
    <section className="welcome">
      <div>
        <div className="eyebrow">KALKULATOR PENGHASILAN</div>
        <h1>
          Halo, semangat kerja! <span>✦</span>
        </h1>
        <p>Atur detail payroll dan lihat estimasi gajimu di sini.</p>
      </div>
      <div className="welcome-art" aria-hidden="true">
        <span className="sun">✳</span>
        <div className="art-card">
          ✦<br />
          <b>payday</b>
        </div>
        <span className="sparkle">✧</span>
      </div>
    </section>
  );
}

export function SalaryDashboard({ initialDate }: { initialDate: string }) {
  const [today] = useState(() => new Date(initialDate));
  const { payroll, summary, update } = usePayroll(today);
  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(today);

  return (
    <main className="dashboard">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">g</span>
          <span>
            gajian<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="top-right">
          <span className="today-label">{todayLabel}</span>
          <span className="avatar">A</span>
        </div>
      </header>

      <div className="content">
        <WelcomeBanner />
        <SummaryCards
          summary={summary}
          deductionCount={payroll.deductions.length}
        />

        <section className="details-grid">
          <div className="left-column">
            <PayrollSettingsPanel
              payroll={payroll}
              summary={summary}
              update={update}
            />
            <AttendancePanel
              payroll={payroll}
              scheduledDays={summary.scheduledDays}
              update={update}
            />
            <EarningsPanel payroll={payroll} update={update} />
          </div>

          <div className="right-column">
            <DeductionsPanel
              deductions={payroll.deductions}
              total={summary.deductions}
              update={update}
            />
            <AveragePanel summary={summary} />
            <div className="privacy-note">
              <span>♧</span>
              <p>
                Datamu hanya tersimpan di sesi browser ini dan akan hilang saat
                sesi berakhir.
              </p>
            </div>
          </div>
        </section>

        <footer>
          Dirancang untuk bantu kamu lebih siap menyambut hari gajian{" "}
          <span>♥</span>
        </footer>
      </div>
    </main>
  );
}
