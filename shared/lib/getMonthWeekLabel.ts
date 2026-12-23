export function getMonthWeekLabel(startDateStr: string): string {
  const [yearStr, monthStr, dayStr] = startDateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  // 해당 월 1일의 요일 (0: 일요일 ~ 6: 토요일)
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  // 1일 앞의 빈칸을 포함해 며칠째 칸에 있는지 계산 후 7로 나눔
  const weekNumber = Math.ceil((day + firstDayOfWeek) / 7);

  return `${month}월 ${weekNumber}주차`;
}
