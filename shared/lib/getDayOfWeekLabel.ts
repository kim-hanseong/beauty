const WEEKDAYS_SHORT = ["일", "월", "화", "수", "목", "금", "토"] as const;
const WEEKDAYS_LONG = [
  "일요일",
  "월요일",
  "화요일",
  "수요일",
  "목요일",
  "금요일",
  "토요일",
] as const;
export function getDayOfWeekLabel(
  year: number,
  month: number,
  day: number,
  format: "short" | "long" = "short",
): string {
  const index = new Date(year, month - 1, day).getDay();
  return format === "long" ? WEEKDAYS_LONG[index] : WEEKDAYS_SHORT[index];
}

export function getDayOfWeekFromDateStr(
  dateStr: string,
  format: "short" | "long" = "short",
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  return getDayOfWeekLabel(y, m, d, format);
}

// 사용 예: getDayOfWeekFromDateStr("2026-12-05") -> "토"
