interface CreateSkinCalendarNavigationParams {
  year: number;
  month: number;
  isMinMonth: boolean;
  isMaxMonth: boolean;
  onMonthChange: (year: number, month: number) => void;
}

/**
 * 피부 캘린더의 이전 달·다음 달 이동 핸들러를 생성합니다.
 *
 * 1월에서 이전 달로 이동하면 전년 12월로, 12월에서 다음 달로
 * 이동하면 다음 해 1월로 연도가 함께 바뀝니다.
 * 최소·최대 월에 도달한 상태에서는 이동하지 않습니다.
 *
 * @param year 현재 표시 중인 연도 (예: 2026)
 * @param month 현재 표시 중인 월 (1 ~ 12)
 * @param isMinMonth 이동 가능한 최소 월인지 여부. true면 이전 달 이동을 막습니다
 * @param isMaxMonth 이동 가능한 최대 월인지 여부. true면 다음 달 이동을 막습니다
 * @param onMonthChange 이동할 연·월이 정해졌을 때 호출되는 콜백
 * @returns 이전 달·다음 달 이동 핸들러
 * @returns handlePrevMonth 이전 달로 이동하는 함수
 * @returns handleNextMonth 다음 달로 이동하는 함수
 */
export function createSkinCalendarNavigation({
  year,
  month,
  isMinMonth,
  isMaxMonth,
  onMonthChange,
}: CreateSkinCalendarNavigationParams) {
  // 1. 이전 달로 이동하는 함수
  const handlePrevMonth = () => {
    if (isMinMonth) return;

    if (month === 1) {
      onMonthChange(year - 1, 12);
    } else {
      onMonthChange(year, month - 1);
    }
  };

  // 2. 다음 달로 이동하는 함수
  const handleNextMonth = () => {
    if (isMaxMonth) return;

    if (month === 12) {
      onMonthChange(year + 1, 1);
    } else {
      onMonthChange(year, month + 1);
    }
  };

  return {
    handlePrevMonth,
    handleNextMonth,
  };
}
