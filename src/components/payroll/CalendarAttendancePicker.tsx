"use client";

import { useState } from "react";
import { daysInMonth, toDateKey } from "@/lib/calculations/dates";
import { getWorkingDatesInRange } from "@/lib/calculations/attendance";

type CalendarAttendancePickerProps = {
  selectedDates: string[];
  workingDays: number;
  onChange: (dates: string[]) => void;
};

export function CalendarAttendancePicker({
  selectedDates,
  workingDays,
  onChange,
}: CalendarAttendancePickerProps) {
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);
  const monthTitle = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(calendarMonth);
  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  ).getDay();
  const numberOfDays = daysInMonth(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
  );

  const applyRange = (start: string, end: string) => {
    const normalizedStart = start <= end ? start : end;
    const normalizedEnd = start <= end ? end : start;
    setRangeStart(normalizedStart);
    setRangeEnd(normalizedEnd);
    onChange(getWorkingDatesInRange(start, end, workingDays));
  };

  const chooseDate = (dateKey: string) => {
    if (rangeStart && rangeEnd) {
      const start = rangeStart <= rangeEnd ? rangeStart : rangeEnd;
      const end = rangeStart <= rangeEnd ? rangeEnd : rangeStart;
      const isWorkday = getWorkingDatesInRange(dateKey, dateKey, workingDays).length > 0;
      if (dateKey >= start && dateKey <= end && isWorkday) {
        const isSelected = selectedDates.includes(dateKey);
        onChange(
          isSelected
            ? selectedDates.filter((date) => date !== dateKey)
            : [...selectedDates, dateKey].sort(),
        );
        return;
      }
    }

    if (!rangeStart || rangeEnd) {
      setRangeStart(dateKey);
      setRangeEnd(null);
      onChange([]);
      return;
    }

    applyRange(rangeStart, dateKey);
  };

  const resetSelection = () => {
    setRangeStart(null);
    setRangeEnd(null);
    onChange([]);
  };

  return (
    <div className="calendar">
      <div className="calendar-range">
        <label>
          Dari
          <input
            type="date"
            value={rangeStart ?? ""}
            onChange={(event) => setRangeStart(event.target.value || null)}
          />
        </label>
        <label>
          Sampai
          <input
            type="date"
            value={rangeEnd ?? ""}
            onChange={(event) => setRangeEnd(event.target.value || null)}
          />
        </label>
        <button
          type="button"
          disabled={!rangeStart || !rangeEnd}
          onClick={() =>
            rangeStart && rangeEnd && applyRange(rangeStart, rangeEnd)
          }
        >
          Terapkan
        </button>
        <button
          className="reset-dates"
          type="button"
          disabled={!selectedDates.length && !rangeStart && !rangeEnd}
          onClick={resetSelection}
        >
          Reset tanggal
        </button>
      </div>

      <div className="calendar-nav">
        <button
          type="button"
          aria-label="Bulan sebelumnya"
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
          aria-label="Bulan berikutnya"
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
        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => (
          <span className="day-name" key={day}>
            {day}
          </span>
        ))}
        {Array.from({ length: firstDay }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {Array.from({ length: numberOfDays }, (_, index) => {
          const dateKey = toDateKey(
            new Date(
              calendarMonth.getFullYear(),
              calendarMonth.getMonth(),
              index + 1,
            ),
          );
          const isSelected = selectedDates.includes(dateKey);
          const isRangeEdge = dateKey === rangeStart || dateKey === rangeEnd;

          return (
            <button
              key={dateKey}
              type="button"
              aria-pressed={isSelected}
              title={
                isSelected
                  ? "Klik untuk uncheck tanggal ini"
                  : "Klik untuk memilih tanggal atau mengatur rentang"
              }
              className={`day ${isSelected ? "selected" : ""} ${isRangeEdge ? "range-edge" : ""}`}
              onClick={() => chooseDate(dateKey)}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
      <small>
        {rangeStart && !rangeEnd
          ? "Pilih tanggal akhir rentang"
          : `${selectedDates.length} hari kerja dipilih · klik tanggal terpilih untuk uncheck`}
      </small>
    </div>
  );
}
