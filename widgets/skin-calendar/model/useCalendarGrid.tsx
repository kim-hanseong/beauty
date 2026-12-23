import { useMemo } from "react";
import { buildWeeks } from "./buildWeeks";

// useCalendarGrid.ts : 계산만 (쿼리 없음)
export function useCalendarGrid(year: number, month: number) {
  return useMemo(() => buildWeeks(year, month), [year, month]);
  //   → { weeks, isMinMonth, isMaxMonth, isFutureMonth, isCurrentMonthYear, today }
}
