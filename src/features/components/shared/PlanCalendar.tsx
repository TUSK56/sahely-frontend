"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, toDateOnlyString } from "@/src/lib/utils";

/* Calendar helpers  */

function startOfMonth(year: number, month: number) {
  return new Date(year, month, 1);
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isInRange(date: Date, from: Date | null, to: Date | null) {
  if (!from || !to) return false;
  const t = date.getTime();
  return t > from.getTime() && t < to.getTime();
}

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/* Calendar component ─ */

export interface CalendarProps {
  checkIn: Date | null;
  checkOut: Date | null;
  onSelectDate: (date: Date) => void;
  blockedDates?: { date: string; reason: string; booking_id: string }[];
}

export function PlanCalendar({ checkIn, checkOut, onSelectDate, blockedDates }: CalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const blockedDateSet = useMemo(() => {
    return new Set(blockedDates?.map((b) => b.date) ?? []);
  }, [blockedDates]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDayOfWeek = startOfMonth(viewYear, viewMonth).getDay();
  const totalDays = daysInMonth(viewYear, viewMonth);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  const cells: (Date | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div>
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4 text-[#5E6470]" />
        </button>
        <span className="text-sm font-semibold text-[#1A1A1A]">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4 text-[#5E6470]" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-center text-[11px] font-bold text-[#9CA3AF] py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Date grid */}
      <div className="grid grid-cols-7 gap-x-1 gap-y-3">
        {cells.map((date, idx) => {
          if (!date)
            return (
              <div
                key={`empty-${idx}`}
                className="flex h-9 items-center justify-center"
              />
            );

          const isPast = date < today;
          const dateStr = toDateOnlyString(date);
          const isBlocked = blockedDateSet.has(dateStr);
          const isDisabled = isPast || isBlocked;
          const isStart = checkIn ? isSameDay(date, checkIn) : false;
          const isEnd = checkOut ? isSameDay(date, checkOut) : false;
          const inRange = isInRange(date, checkIn, checkOut);
          const isSelected = isStart || isEnd;

          return (
            <div
              key={date.toISOString()}
              className="flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => !isDisabled && onSelectDate(date)}
                disabled={isDisabled}
                className={cn(
                  "flex h-9 w-9 items-center justify-center text-sm font-medium transition-colors duration-200",
                  isPast &&
                    "cursor-not-allowed text-[#D1D5DB]",
                  !isPast &&
                    isBlocked &&
                    !isSelected &&
                    "cursor-not-allowed pointer-events-none rounded-lg bg-[#F4EBE1] text-[#9CA3AF] line-through opacity-70",
                  !isPast &&
                    isBlocked &&
                    isSelected &&
                    "cursor-not-allowed pointer-events-none rounded-full bg-[#1B2A41] text-white line-through opacity-80",
                  !isDisabled &&
                    isSelected &&
                    "rounded-full bg-[#1B2A41] text-white shadow-md",
                  !isDisabled &&
                    !isSelected &&
                    inRange &&
                    "rounded-lg bg-[#E2DCCB] text-[#1B2A41]",
                  !isDisabled &&
                    !isSelected &&
                    !inRange &&
                    "cursor-pointer rounded-full text-[#374151] hover:bg-[#F3F4F6]"
                )}
              >
                {date.getDate()}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PlanCalendar;
