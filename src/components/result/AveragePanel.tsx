import { formatCurrency } from "@/lib/currency";
import type { PayrollSummary } from "@/lib/calculations/payroll";

export function AveragePanel({ summary }: { summary: PayrollSummary }) {
  return (
    <article className="panel average-panel">
      <div className="panel-heading">
        <div>
          <div className="section-kicker">RATA-RATA PENGHASILAN</div>
          <h2>Nilai per waktu</h2>
        </div>
        <span className="average-emoji">◷</span>
      </div>
      <div className="average-row">
        <span>
          <i className="avg-dot day-dot" />Per hari kerja
        </span>
        <strong>{formatCurrency(summary.averagePerDay)}</strong>
      </div>
      <div className="average-row">
        <span>
          <i className="avg-dot hour-dot" />Per jam kerja
        </span>
        <strong>{formatCurrency(summary.averagePerHour)}</strong>
      </div>
      <div className="average-note">
        Dihitung dari estimasi gaji bersih periode ini.
      </div>
    </article>
  );
}
