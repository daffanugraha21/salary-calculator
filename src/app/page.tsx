"use client";

import { useEffect, useMemo, useState } from "react";

type Deduction = { id: number; label: string; amount: number };
type Payroll = {
  closingDay: number;
  payday: number;
  workingDays: number;
  hoursPerDay: number;
  dailyRate: number;
  trainingEnabled: boolean;
  trainingDays: number;
  trainingRate: number;
  bonusEnabled: boolean;
  bonus: number;
  deductions: Deduction[];
  attendanceMode: "manual" | "calendar";
  attendance: number;
  selectedDates: string[];
};

const defaults: Payroll = {
  closingDay: 25,
  payday: 1,
  workingDays: 5,
  hoursPerDay: 8,
  dailyRate: 150000,
  trainingEnabled: false,
  trainingDays: 0,
  trainingRate: 50000,
  bonusEnabled: false,
  bonus: 0,
  deductions: [{ id: 1, label: "Potongan lainnya", amount: 0 }],
  attendanceMode: "manual",
  attendance: 22,
  selectedDates: [],
};
const money = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
const daysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();
const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);

function getPeriod(today: Date, closingDay: number) {
  const end = new Date(
    today.getFullYear(),
    today.getMonth(),
    Math.min(closingDay, daysInMonth(today.getFullYear(), today.getMonth())),
  );
  if (today > end) end.setMonth(end.getMonth() + 1);
  const start = new Date(
    end.getFullYear(),
    end.getMonth() - 1,
    Math.min(
      closingDay + 1,
      daysInMonth(end.getFullYear(), end.getMonth() - 1),
    ),
  );
  return { start, end };
}
function countWeekdays(start: Date, end: Date, weekly: number) {
  let count = 0;
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1))
    if (d.getDay() !== 0 && d.getDay() !== 6) count++;
  return weekly === 5 ? count : Math.round((count * weekly) / 5);
}

export default function Home() {
  const [payroll, setPayroll] = useState<Payroll>(() => {
    if (typeof window === "undefined") return defaults;
    try {
      const saved = window.sessionStorage.getItem("salary-calculator-v1");
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });
  const [ready] = useState(true);
  const [today] = useState(() => new Date());
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);

  useEffect(() => {
    if (ready)
      sessionStorage.setItem("salary-calculator-v1", JSON.stringify(payroll));
  }, [payroll, ready]);

  const period = useMemo(
    () => getPeriod(today, payroll.closingDay),
    [today, payroll.closingDay],
  );
  const scheduledDays = useMemo(
    () => countWeekdays(period.start, period.end, payroll.workingDays),
    [period, payroll.workingDays],
  );
  const attendance =
    payroll.attendanceMode === "calendar"
      ? payroll.selectedDates.length
      : payroll.attendance;
  const gross =
    attendance * payroll.dailyRate +
    (payroll.trainingEnabled
      ? payroll.trainingDays * payroll.trainingRate
      : 0) +
    (payroll.bonusEnabled ? payroll.bonus : 0);
  const deductions = payroll.deductions.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );
  const net = gross - deductions;
  const update = <K extends keyof Payroll>(key: K, value: Payroll[K]) =>
    setPayroll((p) => ({ ...p, [key]: value }));
  const resetDateSelection = () => {
    setRangeStart(null);
    setRangeEnd(null);
    update("selectedDates", []);
  };
  const applyDateRange = (startKey: string, endKey: string) => {
    const first = new Date(`${startKey}T00:00:00`);
    const last = new Date(`${endKey}T00:00:00`);
    const start = first <= last ? first : last;
    const end = first <= last ? last : first;
    const selected: string[] = [];
    for (
      const date = new Date(start);
      date <= end;
      date.setDate(date.getDate() + 1)
    ) {
      const weekday = date.getDay();
      const isWorkingDay =
        payroll.workingDays === 7 ||
        (payroll.workingDays === 6 && weekday !== 0) ||
        (payroll.workingDays === 5 && weekday !== 0 && weekday !== 6);
      if (isWorkingDay) selected.push(dateKey(date));
    }
    setRangeStart(dateKey(start));
    setRangeEnd(dateKey(end));
    update("selectedDates", selected);
  };
  const chooseRangeDate = (key: string) => {
    if (rangeStart !== null && rangeEnd !== null) {
      const start = rangeStart < rangeEnd ? rangeStart : rangeEnd;
      const end = rangeStart < rangeEnd ? rangeEnd : rangeStart;
      const weekday = new Date(`${key}T00:00:00`).getDay();
      const isWorkingDay =
        payroll.workingDays === 7 ||
        (payroll.workingDays === 6 && weekday !== 0) ||
        (payroll.workingDays === 5 && weekday !== 0 && weekday !== 6);
      if (key >= start && key <= end && isWorkingDay) {
        const selected = payroll.selectedDates.includes(key);
        update(
          "selectedDates",
          selected
            ? payroll.selectedDates.filter((date) => date !== key)
            : [...payroll.selectedDates, key].sort(),
        );
        return;
      }
    }

    if (rangeStart === null || rangeEnd !== null) {
      setRangeStart(key);
      setRangeEnd(null);
      update("selectedDates", []);
      return;
    }

    applyDateRange(rangeStart, key);
  };
  const numberField = (
    label: string,
    value: number,
    onChange: (n: number) => void,
    suffix?: string,
    min = 0,
  ) => (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input
          type="number"
          min={min}
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <small>{suffix}</small>
      </div>
    </label>
  );
  const monthTitle = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(calendarMonth);
  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  ).getDay();
  const calendarDays = daysInMonth(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
  );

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
          <span className="today-label">
            {new Intl.DateTimeFormat("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(today)}
          </span>
          <span className="avatar">A</span>
        </div>
      </header>
      <div className="content">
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

        <section className="summary-grid" aria-label="Ringkasan gaji">
          <article className="summary-card net-card">
            <div className="card-label">
              Estimasi gaji bersih <span className="label-icon">↗</span>
            </div>
            <div className="amount">{money(net)}</div>
            <div className="card-foot">
              <span className="live-dot" />
              Perkiraan periode ini
            </div>
            <div className="card-decoration">✳</div>
          </article>
          <article className="summary-card">
            <div className="card-label">
              Pendapatan kotor <span className="metric-icon green">↗</span>
            </div>
            <div className="amount">{money(gross)}</div>
            <div className="card-foot">Sebelum potongan</div>
          </article>
          <article className="summary-card">
            <div className="card-label">
              Total potongan <span className="metric-icon coral">↘</span>
            </div>
            <div className="amount">{money(deductions)}</div>
            <div className="card-foot">
              Dari {payroll.deductions.length} jenis potongan
            </div>
          </article>
        </section>

        <section className="details-grid">
          <div className="left-column">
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
                  {formatDate(period.start)} <span>—</span>{" "}
                  {formatDate(period.end)}
                </strong>
                <div className="period-meta">
                  <span>◷ Gajian setiap tanggal {payroll.payday}</span>
                  <span className="meta-separator">·</span>
                  <span>{scheduledDays} hari kerja terjadwal</span>
                </div>
              </div>
              <div className="settings-grid">
                {numberField(
                  "Tanggal tutup buku",
                  payroll.closingDay,
                  (n) => update("closingDay", Math.min(31, Math.max(1, n))),
                  "tgl",
                  1,
                )}
                {numberField(
                  "Tanggal gajian",
                  payroll.payday,
                  (n) => update("payday", Math.min(31, Math.max(1, n))),
                  "tgl",
                  1,
                )}
                <label className="field">
                  <span>Hari kerja per minggu</span>
                  <select
                    value={payroll.workingDays}
                    onChange={(e) =>
                      update("workingDays", Number(e.target.value))
                    }
                  >
                    <option value="5">5 hari</option>
                    <option value="6">6 hari</option>
                    <option value="7">7 hari</option>
                  </select>
                </label>
                {numberField(
                  "Jam kerja per hari",
                  payroll.hoursPerDay,
                  (n) => update("hoursPerDay", n),
                  "jam",
                )}
              </div>
            </article>

            <article className="panel attendance-panel">
              <div className="panel-heading">
                <div>
                  <div className="section-kicker">KEHADIRAN</div>
                  <h2>Hari kerja kamu</h2>
                </div>
                <span className="section-emoji">☀</span>
              </div>
              <div className="attendance-tabs">
                <button
                  className={
                    payroll.attendanceMode === "manual" ? "tab active" : "tab"
                  }
                  onClick={() => update("attendanceMode", "manual")}
                >
                  Input manual
                </button>
                <button
                  className={
                    payroll.attendanceMode === "calendar" ? "tab active" : "tab"
                  }
                  onClick={() => update("attendanceMode", "calendar")}
                >
                  Pilih kalender
                </button>
              </div>
              {payroll.attendanceMode === "manual" ? (
                <div className="attendance-manual">
                  {numberField(
                    "Total hari masuk kerja",
                    payroll.attendance,
                    (n) => update("attendance", n),
                    "hari",
                  )}
                  <span className="attendance-hint">
                    Dari {scheduledDays} hari kerja terjadwal
                  </span>
                  <div className="attendance-progress">
                    <span
                      style={{
                        width: `${Math.min(100, scheduledDays ? (payroll.attendance / scheduledDays) * 100 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="calendar">
                  <div className="calendar-range">
                    <label>
                      Dari
                      <input
                        type="date"
                        value={rangeStart ?? ""}
                        onChange={(e) => setRangeStart(e.target.value || null)}
                      />
                    </label>
                    <label>
                      Sampai
                      <input
                        type="date"
                        value={rangeEnd ?? ""}
                        onChange={(e) => setRangeEnd(e.target.value || null)}
                      />
                    </label>
                    <button
                      type="button"
                      disabled={!rangeStart || !rangeEnd}
                      onClick={() =>
                        rangeStart &&
                        rangeEnd &&
                        applyDateRange(rangeStart, rangeEnd)
                      }
                    >
                      Terapkan
                    </button>
                    <button
                      className="reset-dates"
                      type="button"
                      disabled={
                        !payroll.selectedDates.length &&
                        !rangeStart &&
                        !rangeEnd
                      }
                      onClick={resetDateSelection}
                    >
                      Reset tanggal
                    </button>
                  </div>
                  <div className="calendar-nav">
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(
                            calendarMonth.getFullYear(),
                            calendarMonth.getMonth() - 1,
                            1,
                          ),
                        )
                      }
                    >
                      ‹
                    </button>
                    <strong>{monthTitle}</strong>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(
                            calendarMonth.getFullYear(),
                            calendarMonth.getMonth() + 1,
                            1,
                          ),
                        )
                      }
                    >
                      ›
                    </button>
                  </div>
                  <div className="calendar-days">
                    {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(
                      (d) => (
                        <span className="day-name" key={d}>
                          {d}
                        </span>
                      ),
                    )}
                    {Array.from({ length: firstDay }, (_, i) => (
                      <span key={`blank-${i}`} />
                    ))}
                    {Array.from({ length: calendarDays }, (_, i) => {
                      const day = i + 1;
                      const key = dateKey(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth(),
                          day,
                        ),
                      );
                      const selected = payroll.selectedDates.includes(key);
                      const rangeEdge = key === rangeStart || key === rangeEnd;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={selected}
                          title={
                            selected
                              ? "Klik untuk uncheck tanggal ini"
                              : "Klik untuk memilih tanggal atau mengatur rentang"
                          }
                          className={`day ${selected ? "selected" : ""} ${rangeEdge ? "range-edge" : ""}`}
                          onClick={() => chooseRangeDate(key)}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <small>
                    {rangeStart && !rangeEnd
                      ? "Pilih tanggal akhir rentang"
                      : `${payroll.selectedDates.length} hari kerja dipilih · klik tanggal terpilih untuk uncheck`}
                  </small>
                </div>
              )}
            </article>

            <article className="panel earnings-panel">
              <div className="panel-heading">
                <div>
                  <div className="section-kicker">KOMPONEN GAJI</div>
                  <h2>Penghasilan tambahan</h2>
                </div>
                <span className="section-emoji">✦</span>
              </div>
              <div className="earnings-fields">
                {numberField(
                  "Upah per hari",
                  payroll.dailyRate,
                  (n) => update("dailyRate", n),
                  "IDR",
                )}
              </div>
              <div className="bonus-row">
                <div>
                  <strong>Hari training</strong>
                  <span>Masukkan hari dan upah training</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={payroll.trainingEnabled ?? false}
                    onChange={(e) =>
                      update("trainingEnabled", e.target.checked)
                    }
                  />
                  <span />
                </label>
              </div>
              {payroll.trainingEnabled && (
                <div className="earnings-fields training-inputs">
                  {numberField(
                    "Jumlah hari training",
                    payroll.trainingDays,
                    (n) => update("trainingDays", n),
                    "hari",
                  )}
                  {numberField(
                    "Upah training per hari",
                    payroll.trainingRate,
                    (n) => update("trainingRate", n),
                    "IDR",
                  )}
                </div>
              )}
              <div className="bonus-row">
                <div>
                  <strong>Bonus tambahan</strong>
                  <span>Tambahkan bonus ke estimasi gajimu</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={payroll.bonusEnabled}
                    onChange={(e) => update("bonusEnabled", e.target.checked)}
                  />
                  <span />
                </label>
              </div>
              {payroll.bonusEnabled && (
                <div className="bonus-input">
                  {numberField(
                    "Nominal bonus",
                    payroll.bonus,
                    (n) => update("bonus", n),
                    "IDR",
                  )}
                </div>
              )}
            </article>
          </div>

          <div className="right-column">
            <article className="panel deduction-panel">
              <div className="panel-heading">
                <div>
                  <div className="section-kicker">POTONGAN GAJI</div>
                  <h2>Rincian potongan</h2>
                </div>
                <span className="deduct-icon">−</span>
              </div>
              <p className="panel-subtitle">
                Catat potongan yang berlaku di periode ini.
              </p>
              <div className="deduction-list">
                {payroll.deductions.map((item, i) => (
                  <div className="deduction-item" key={item.id}>
                    <label className="deduction-name">
                      <span>{i === 0 ? "◇" : "◈"}</span>
                      <input
                        aria-label="Nama potongan"
                        value={item.label}
                        onChange={(e) =>
                          update(
                            "deductions",
                            payroll.deductions.map((d) =>
                              d.id === item.id
                                ? { ...d, label: e.target.value }
                                : d,
                            ),
                          )
                        }
                      />
                    </label>
                    <div className="deduction-amount">
                      <small>Rp</small>
                      <input
                        aria-label="Nominal potongan"
                        type="number"
                        min="0"
                        value={item.amount}
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) =>
                          update(
                            "deductions",
                            payroll.deductions.map((d) =>
                              d.id === item.id
                                ? { ...d, amount: Number(e.target.value) }
                                : d,
                            ),
                          )
                        }
                      />
                    </div>
                    <button
                      aria-label="Hapus potongan"
                      className="remove-deduction"
                      onClick={() =>
                        update(
                          "deductions",
                          payroll.deductions.filter((d) => d.id !== item.id),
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
                    ...payroll.deductions,
                    { id: Date.now(), label: "Potongan baru", amount: 0 },
                  ])
                }
              >
                <span>＋</span> Tambah potongan
              </button>
              <div className="deduction-total">
                <span>Total potongan</span>
                <strong>{money(deductions)}</strong>
              </div>
            </article>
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
                  <i className="avg-dot day-dot" />
                  Per hari kerja
                </span>
                <strong>{money(attendance ? net / attendance : 0)}</strong>
              </div>
              <div className="average-row">
                <span>
                  <i className="avg-dot hour-dot" />
                  Per jam kerja
                </span>
                <strong>
                  {money(
                    attendance && payroll.hoursPerDay
                      ? net / (attendance * payroll.hoursPerDay)
                      : 0,
                  )}
                </strong>
              </div>
              <div className="average-note">
                Dihitung dari estimasi gaji bersih periode ini.
              </div>
            </article>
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
