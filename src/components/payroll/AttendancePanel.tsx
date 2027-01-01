"use client";

import { CalendarAttendancePicker } from "@/components/payroll/CalendarAttendancePicker";
import { NumberField } from "@/components/payroll/NumberField";
import type { Payroll, PayrollUpdater } from "@/types/payroll";

type AttendancePanelProps = {
  payroll: Payroll;
  scheduledDays: number;
  update: PayrollUpdater;
};

export function AttendancePanel({
  payroll,
  scheduledDays,
  update,
}: AttendancePanelProps) {
  return (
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
          className={payroll.attendanceMode === "manual" ? "tab active" : "tab"}
          onClick={() => update("attendanceMode", "manual")}
        >
          Input manual
        </button>
        <button
          className={payroll.attendanceMode === "calendar" ? "tab active" : "tab"}
          onClick={() => update("attendanceMode", "calendar")}
        >
          Pilih kalender
        </button>
      </div>

      {payroll.attendanceMode === "manual" ? (
        <div className="attendance-manual">
          <NumberField
            label="Total hari masuk kerja"
            value={payroll.attendance}
            suffix="hari"
            onChange={(value) => update("attendance", value)}
          />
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
        <CalendarAttendancePicker
          selectedDates={payroll.selectedDates}
          workingDays={payroll.workingDays}
          onChange={(dates) => update("selectedDates", dates)}
        />
      )}
    </article>
  );
}
