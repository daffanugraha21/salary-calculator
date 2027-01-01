import { NumberField } from "@/components/payroll/NumberField";
import { WORKING_DAY_OPTIONS } from "@/constants/payroll";
import { formatDate } from "@/lib/calculations/dates";
import type { Payroll, PayrollUpdater } from "@/types/payroll";
import type { PayrollSummary } from "@/lib/calculations/payroll";

type PayrollSettingsPanelProps = {
  payroll: Payroll;
  summary: PayrollSummary;
  update: PayrollUpdater;
};

export function PayrollSettingsPanel({
  payroll,
  summary,
  update,
}: PayrollSettingsPanelProps) {
  return (
    <article className="panel period-panel">
      <div className="panel-heading">
        <div>
          <div className="section-kicker">PERIODE PENGGAJIAN</div>
          <h2>Jadwal payroll</h2>
        </div>
        <span className="calendar-emoji">◷</span>
      </div>

      <div className="period-box">
        <div className="period-label">PERIODE BERJALAN</div>
        <strong>
          {formatDate(summary.period.start)} <span>—</span>{" "}
          {formatDate(summary.period.end)}
        </strong>
        <div className="period-meta">
          <span>◷ Gajian setiap tanggal {payroll.payday}</span>
          <span className="meta-separator">·</span>
          <span>{summary.scheduledDays} hari kerja terjadwal</span>
        </div>
      </div>

      <div className="settings-grid">
        <NumberField
          label="Tanggal tutup buku"
          value={payroll.closingDay}
          min={1}
          suffix="tgl"
          onChange={(value) =>
            update("closingDay", Math.min(31, Math.max(1, value)))
          }
        />
        <NumberField
          label="Tanggal gajian"
          value={payroll.payday}
          min={1}
          suffix="tgl"
          onChange={(value) =>
            update("payday", Math.min(31, Math.max(1, value)))
          }
        />
        <label className="field">
          <span>Hari kerja per minggu</span>
          <select
            value={payroll.workingDays}
            onChange={(event) =>
              update("workingDays", Number(event.target.value))
            }
          >
            {WORKING_DAY_OPTIONS.map((days) => (
              <option key={days} value={days}>
                {days} hari
              </option>
            ))}
          </select>
        </label>
        <NumberField
          label="Jam kerja per hari"
          value={payroll.hoursPerDay}
          suffix="jam"
          onChange={(value) => update("hoursPerDay", value)}
        />
      </div>
    </article>
  );
}
