import type { Deduction, PayrollUpdater } from "@/types/payroll";
import { formatCurrency } from "@/lib/currency";

type DeductionsPanelProps = {
  deductions: Deduction[];
  total: number;
  update: PayrollUpdater;
};

export function DeductionsPanel({
  deductions,
  total,
  update,
}: DeductionsPanelProps) {
  const updateDeduction = (id: number, patch: Partial<Deduction>) => {
    update(
      "deductions",
      deductions.map((deduction) =>
        deduction.id === id ? { ...deduction, ...patch } : deduction,
      ),
    );
  };

  return (
    <article className="panel deduction-panel">
      <div className="panel-heading">
        <div>
          <div className="section-kicker">POTONGAN GAJI</div>
          <h2>Rincian potongan</h2>
        </div>
        <span className="deduct-icon">−</span>
      </div>
      <p className="panel-subtitle">Catat potongan yang berlaku di periode ini.</p>

      <div className="deduction-list">
        {deductions.map((deduction, index) => (
          <div className="deduction-item" key={deduction.id}>
            <label className="deduction-name">
              <span>{index === 0 ? "◇" : "◈"}</span>
              <input
                aria-label="Nama potongan"
                value={deduction.label}
                onChange={(event) =>
                  updateDeduction(deduction.id, { label: event.target.value })
                }
              />
            </label>
            <div className="deduction-amount">
              <small>Rp</small>
              <input
                aria-label="Nominal potongan"
                type="number"
                min="0"
                value={deduction.amount}
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) =>
                  updateDeduction(deduction.id, {
                    amount: Number(event.target.value),
                  })
                }
              />
            </div>
            <button
              aria-label="Hapus potongan"
              className="remove-deduction"
              onClick={() =>
                update(
                  "deductions",
                  deductions.filter((item) => item.id !== deduction.id),
                )
              }
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <button
        className="add-deduction"
        onClick={() =>
          update("deductions", [
            ...deductions,
            { id: Date.now(), label: "Potongan baru", amount: 0 },
          ])
        }
      >
        <span>＋</span> Tambah potongan
      </button>

      <div className="deduction-total">
        <span>Total potongan</span>
        <strong>{formatCurrency(total)}</strong>
      </div>
    </article>
  );
}
