import { formatCurrency } from "@/lib/currency";
import type { PayrollSummary } from "@/lib/calculations/payroll";

type SummaryCardsProps = {
  summary: PayrollSummary;
  deductionCount: number;
};

export function SummaryCards({ summary, deductionCount }: SummaryCardsProps) {
  return (
    <section className="summary-grid" aria-label="Ringkasan gaji">
      <article className="summary-card net-card">
        <div className="card-label">
          Estimasi gaji bersih <span className="label-icon">↗</span>
        </div>
        <div className="amount">{formatCurrency(summary.net)}</div>
        <div className="card-foot">
          <span className="live-dot" />Perkiraan periode ini
        </div>
        <div className="card-decoration">✳</div>
      </article>
      <article className="summary-card">
        <div className="card-label">
          Pendapatan kotor <span className="metric-icon green">↗</span>
        </div>
        <div className="amount">{formatCurrency(summary.gross)}</div>
        <div className="card-foot">Sebelum potongan</div>
      </article>
      <article className="summary-card">
        <div className="card-label">
          Total potongan <span className="metric-icon coral">↘</span>
        </div>
        <div className="amount">{formatCurrency(summary.deductions)}</div>
        <div className="card-foot">Dari {deductionCount} jenis potongan</div>
      </article>
    </section>
  );
}
