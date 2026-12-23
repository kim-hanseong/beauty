"use client";
// entities/skin-record/model/useSkinDate.ts (또는 원하는 경로)
import { useState, useEffect } from "react";
import { getWeeklyDates } from "@/shared/lib/dateUtils";

export function useSkinDate() {
  const [isMounted, setIsMounted] = useState(false);
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(11);
  const [selectedDay, setSelectedDay] = useState<number>(2);

  // 마운트 시점에 실제 오늘 날짜로 동기화
  useEffect(() => {
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth() + 1);
    setSelectedDay(now.getDate());
    setIsMounted(true);
  }, []);

  const [currentWeek, setCurrentWeek] = useState(() =>
    getWeeklyDates(year, month, selectedDay),
  );

  // year, month, selectedDay가 바뀔 때마다 주간 날짜 갱신
  useEffect(() => {
    setCurrentWeek(getWeeklyDates(year, month, selectedDay));
  }, [year, month, selectedDay]);

  const handlePrevMonth = () => {
    if (month === 1) {
      setYear((prev) => prev - 1);
      setMonth(12);
    } else {
      setMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setYear((prev) => prev + 1);
      setMonth(1);
    } else {
      setMonth((prev) => prev + 1);
    }
  };

  const formattedDate = `${year}-${String(month).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;

  const now = new Date();
  const todayFormatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  return {
    isMounted,
    year,
    month,
    selectedDay,
    setSelectedDay,
    currentWeek,
    formattedDate,
    todayFormatted,
    handlePrevMonth,
    handleNextMonth,
  };
}
