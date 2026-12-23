// src/shared/lib/dateUtils.ts

/** 주간 날짜 배열의 개별 요일 정보 */
export interface WeekDay {
  year: number;
  month: number;
  day: number;
  formattedDate: string; // "2026-11-08" 형태
}

/** 기준 날짜(기본값: 오늘)의 연·월·일 및 포맷된 문자열 정보 */
export interface TodayParts {
  year: number;
  month: number;
  selectedDay: number;
  formattedDate: string; // "2026-11-08" 형태
}

/**
 * 기준 날짜가 속한 주(일요일 ~ 토요일)의 7일치 날짜 배열을 반환합니다.
 * 월말·연말이 걸쳐 있어도 자동으로 이전/다음 달로 계산됩니다.
 *
 * @param year 기준 연도 (예: 2026)
 * @param month 기준 월 (1 ~ 12)
 * @param day 기준 일 (1 ~ 31)
 * @returns 일요일부터 토요일까지 순서대로 정렬된 WeekDay 배열
 */
export const getWeeklyDates = (
  year: number,
  month: number,
  day: number,
): WeekDay[] => {
  // JS Date의 month는 0부터 시작하므로 1을 빼서 생성
  const targetDate = new Date(year, month - 1, day);
  const dayOfWeek = targetDate.getDay(); // 0(일요일) ~ 6(토요일)

  // 기준 날짜가 속한 주의 일요일 날짜 계산
  const sunday = new Date(targetDate);
  sunday.setDate(targetDate.getDate() - dayOfWeek);

  const weekDays: WeekDay[] = [];

  // 일요일부터 7일치 날짜를 순차적으로 생성
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);

    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const dayNum = d.getDate();

    weekDays.push({
      year: y,
      month: m,
      day: dayNum,
      formattedDate: `${y}-${String(m).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`,
    });
  }

  return weekDays;
};

/**
 * 기준 Date 객체(생략 시 현재 시각)에서 연, 월(1~12), 일, YYYY-MM-DD 문자열을 추출합니다.
 * 여러 컴포넌트에서 반복되는 new Date() 파싱 로직을 통일하기 위해 사용합니다.
 *
 * @param baseDate 기준 Date 객체 (기본값: new Date())
 * @returns 연·월·일 및 formattedDate가 담긴 TodayParts 객체
 */
export function getTodayParts(baseDate: Date = new Date()): TodayParts {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth() + 1;
  const selectedDay = baseDate.getDate();

  return {
    year,
    month,
    selectedDay,
    formattedDate: `${year}-${String(month).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`,
  };
}
