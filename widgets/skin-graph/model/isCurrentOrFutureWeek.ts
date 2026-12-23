// 주어진 주간 날짜 배열이 이번 주이거나 미래인지 확인하는 함수
export const isCurrentOrFutureWeek = (
  weekDays: { formattedDate: string }[],
) => {
  if (!weekDays || weekDays.length === 0) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 주간의 마지막 날(토요일 또는 해당 주의 끝)을 기준으로 비교
  const lastDayOfWeek = new Date(weekDays[weekDays.length - 1].formattedDate);
  lastDayOfWeek.setHours(0, 0, 0, 0);

  // 이번 주의 시작일 구하기 (일요일 기준)
  const currentDayOfWeek = today.getDay();
  const currentWeekStart = new Date(today);
  currentWeekStart.setDate(today.getDate() - currentDayOfWeek);
  currentWeekStart.setHours(0, 0, 0, 0);

  // 마지막 날이 이번 주 시작일보다 크거나 같으면 이번 주이거나 미래인 상태
  return lastDayOfWeek >= currentWeekStart;
};
