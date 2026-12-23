import { WeekDay } from "./dateUtils";

export function getLastWeekSunday(
  year: number,
  month: number,
  day: number,
): WeekDay {
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 7);

  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  return {
    year: y,
    month: m,
    day: d,
    formattedDate: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
  };
}

/**
 * 기준 날짜로부터 14일 전(2주 전) 날짜를 구합니다.
 * 월·연도가 바뀌어도 JavaScript Date 객체가 자동으로 계산합니다.
 */
export function getTwoWeeksAgo(
  year: number,
  month: number,
  day: number,
): WeekDay {
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 14);

  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  return {
    year: y,
    month: m,
    day: d,
    formattedDate: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
  };
}
