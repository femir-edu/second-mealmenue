/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight, Calendar, Sparkles } from "lucide-react";

interface WeeklyCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function WeeklyCalendar({ selectedDate, onSelectDate }: WeeklyCalendarProps) {
  // Calculate the dates for the currently visible week (Monday to Sunday) centered around selectedDate
  const weekDates = useMemo(() => {
    const dates: Date[] = [];
    const current = new Date(selectedDate);
    const dayOfWeek = current.getDay(); // 0: Sun, 1: Mon, ..., 6: Sat
    
    // Let's make Monday the first day of the week, or Sunday if prefer. Let's start from Monday.
    // Offset to get to Monday (e.g. if dayOfWeek is 0 (Sun), offset is -6. If dayOfWeek is 1 (Mon), offset is 0)
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    const monday = new Date(current);
    monday.setDate(current.getDate() + mondayOffset);

    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      dates.push(day);
    }
    return dates;
  }, [selectedDate]);

  // Navigate week
  const navigateWeek = (weeksOffset: number) => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(selectedDate.getDate() + weeksOffset * 7);
    onSelectDate(nextDate);
  };

  const navigateDay = (daysOffset: number) => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(selectedDate.getDate() + daysOffset);
    onSelectDate(nextDate);
  };

  const setToday = () => {
    onSelectDate(new Date());
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  // Format date to local Korean string
  const formattedSelectedDate = useMemo(() => {
    return selectedDate.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
  }, [selectedDate]);

  // Handler for direct date input change
  const handleDatePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      onSelectDate(new Date(e.target.value));
    }
  };

  // HTML Date string in YYYY-MM-DD
  const dateInputString = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
    const day = String(selectedDate.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, [selectedDate]);

  return (
    <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm flex flex-col gap-4">
      {/* Upper Navigation and Date Label */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 bg-amber-50 rounded-lg text-amber-600">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm sm:text-base font-bold text-stone-800 truncate block">
              {formattedSelectedDate}
            </span>
          </div>
        </div>

        {/* Shortcuts & Native Datepicker */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            id="btn-nav-prev-day"
            onClick={() => navigateDay(-1)}
            className="px-2.5 py-1 text-xs font-semibold text-stone-500 hover:text-amber-600 bg-stone-50 hover:bg-amber-50 rounded-lg transition-all border border-stone-100"
          >
            어제
          </button>
          <button
            id="btn-nav-today"
            onClick={setToday}
            className="px-2.5 py-1 text-xs font-bold text-amber-600 hover:text-white bg-amber-50 hover:bg-amber-500 rounded-lg transition-all border border-amber-200"
          >
            오늘
          </button>
          <button
            id="btn-nav-next-day"
            onClick={() => navigateDay(1)}
            className="px-2.5 py-1 text-xs font-semibold text-stone-500 hover:text-amber-600 bg-stone-50 hover:bg-amber-50 rounded-lg transition-all border border-stone-100"
          >
            내일
          </button>

          {/* Date Picker Input */}
          <div className="relative ml-2">
            <input
              id="calendar-date-picker"
              type="date"
              value={dateInputString}
              onChange={handleDatePickerChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-8 h-8 z-10"
              title="날짜 선택하기"
            />
            <button className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-lg text-stone-600 transition-colors flex items-center justify-center w-8 h-8">
              <Calendar className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Week Timeline Ribbon */}
      <div className="flex items-center justify-between gap-1 border-t border-stone-50 pt-4">
        {/* Previous Week */}
        <button
          id="btn-nav-prev-week"
          onClick={() => navigateWeek(-1)}
          className="p-1.5 hover:bg-stone-100 text-stone-400 hover:text-stone-700 rounded-xl transition-all"
          title="이전 주"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* 7 Days Grid */}
        <div className="grid grid-cols-7 gap-1.5 flex-1 max-w-full">
          {weekDates.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isCurrentToday = isSameDay(date, new Date());
            const dayNum = date.getDate();
            const weekdayName = WEEKDAYS[date.getDay()];
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;

            return (
              <button
                key={date.toISOString()}
                id={`date-pill-${date.toISOString().split("T")[0]}`}
                onClick={() => onSelectDate(date)}
                className={`flex flex-col items-center py-2.5 px-1 rounded-xl transition-all relative group ${
                  isSelected
                    ? "bg-gradient-to-b from-amber-400 to-amber-500 text-white shadow-md shadow-amber-200 ring-2 ring-amber-300 ring-offset-1 transform -translate-y-0.5 scale-105"
                    : "bg-stone-50/50 hover:bg-amber-50/40 text-stone-600 hover:text-amber-800"
                }`}
              >
                {/* Weekday Label */}
                <span
                  className={`text-[10px] font-bold tracking-wider ${
                    isSelected
                      ? "text-amber-100"
                      : isWeekend
                      ? "text-orange-400 group-hover:text-orange-500"
                      : "text-stone-400"
                  }`}
                >
                  {weekdayName}
                </span>

                {/* Day Number */}
                <span className="text-sm font-extrabold mt-1 font-mono">
                  {dayNum}
                </span>

                {/* Today Indicator Dot */}
                {isCurrentToday && (
                  <span
                    className={`absolute bottom-1 w-1 h-1 rounded-full ${
                      isSelected ? "bg-white" : "bg-amber-500 animate-pulse"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Next Week */}
        <button
          id="btn-nav-next-week"
          onClick={() => navigateWeek(1)}
          className="p-1.5 hover:bg-stone-100 text-stone-400 hover:text-stone-700 rounded-xl transition-all"
          title="다음 주"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
