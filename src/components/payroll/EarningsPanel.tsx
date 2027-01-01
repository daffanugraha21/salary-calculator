import { NumberField } from "@/components/payroll/NumberField";
import { ToggleRow } from "@/components/payroll/ToggleRow";
import type { Payroll, PayrollUpdater } from "@/types/payroll";

type EarningsPanelProps = {
  payroll: Payroll;
  update: PayrollUpdater;
};

export function EarningsPanel({ payroll, update }: EarningsPanelProps) {
  return (
    <article className="panel earnings-panel">
      <div className="panel-heading">
        <div>
          <div className="section-kicker">KOMPONEN GAJI</div>
          <h2>Penghasilan tambahan</h2>
        </div>
        <span className="section-emoji">✦</span>
      </div>

      <div className="earnings-fields">
        <NumberField
          label="Upah per hari"
          value={payroll.dailyRate}
          suffix="IDR"
          onChange={(value) => update("dailyRate", value)}
        />
      </div>

      <ToggleRow
        title="Hari training"
        description="Masukkan hari dan upah training"
        checked={payroll.trainingEnabled}
        onChange={(checked) => update("trainingEnabled", checked)}
      />
      {payroll.trainingEnabled && (
        <div className="earnings-fields training-inputs">
          <NumberField
            label="Jumlah hari training"
            value={payroll.trainingDays}
            suffix="hari"
            onChange={(value) => update("trainingDays", value)}
          />
          <NumberField
            label="Upah training per hari"
            value={payroll.trainingRate}
            suffix="IDR"
            onChange={(value) => update("trainingRate", value)}
          />
        </div>
      )}

      <ToggleRow
        title="Bonus tambahan"
        description="Tambahkan bonus ke estimasi gajimu"
        checked={payroll.bonusEnabled}
        onChange={(checked) => update("bonusEnabled", checked)}
      />
      {payroll.bonusEnabled && (
        <div className="bonus-input">
          <NumberField
            label="Nominal bonus"
            value={payroll.bonus}
            suffix="IDR"
            onChange={(value) => update("bonus", value)}
          />
        </div>
      )}
    </article>
  );
}
