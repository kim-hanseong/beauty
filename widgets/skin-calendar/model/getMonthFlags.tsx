interface MonthLimit {
  year: number;
  month: number;
}

/**
 * 표시 중인 연·월이 현재 달, 미래 달, 이동 가능 범위의 경계인지 계산합니다.
 *
 * 연·월을 하나의 숫자로 바꿔 비교하므로 연도가 바뀌는 경계에서도
 * 이전·다음 달 판정이 단순해집니다.
 *
 * @param year 표시 중인 연도 (예: 2026)
 * @param month 표시 중인 월 (1 ~ 12)
 * @param now 기준이 되는 현재 날짜. 기본값은 호출 시점의 날짜이며,
 *            테스트에서는 고정된 날짜를 주입할 수 있습니다
 * @param min 이동 가능한 최소 연·월.
 *            기본값은 서비스 시작 월인 2026년 8월입니다
 * @returns 표시 중인 달의 상태
 * @returns isCurrentMonthYear 표시 중인 연·월이 현재 달과 같은지 여부
 * @returns isFutureMonth 표시 중인 연·월이 현재 달보다 미래인지 여부
 * @returns isMaxMonth 다음 달로 이동할 수 없는 상태인지 여부.
 *                     현재 달이거나 미래 달이면 true입니다
 * @returns isMinMonth 이전 달로 이동할 수 없는 상태인지 여부.
 *                     최소 월이거나 그보다 과거이면 true입니다
 * @returns today 기준 날짜의 일(1 ~ 31).
 *                표시 중인 달이 현재 달일 때만 오늘 표시 용도로 사용합니다
 */
export function getMonthFlags(
  year: number,
  month: number,
  now: Date = new Date(),
  min: MonthLimit = { year: 2026, month: 8 }, // 서비스 시작 월 또는 첫 기록 월
) {
  const idx = year * 12 + month; // 연월을 하나의 숫자로
  const nowIdx = now.getFullYear() * 12 + (now.getMonth() + 1);
  const minIdx = min.year * 12 + min.month;

  return {
    isCurrentMonthYear: idx === nowIdx,
    isFutureMonth: idx > nowIdx,
    isMaxMonth: idx >= nowIdx, // 다음 달 버튼 숨김
    isMinMonth: idx <= minIdx, // 이전 달 버튼 숨김
    today: now.getDate(),
  };
}
