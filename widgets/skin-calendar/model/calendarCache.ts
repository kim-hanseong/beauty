// model/calendar.ts

/**
 * 달력의 한 주를 나타내는 배열입니다.
 * 날짜가 있는 칸은 일(1 ~ 31), 빈 칸은 null입니다.
 * 일요일부터 토요일까지 7칸으로 구성됩니다.
 */
export type Week = (number | null)[];

/**
 * 특정 연·월의 달력을 주 단위 배열로 생성합니다.
 *
 * 1일이 시작되기 전의 칸과 마지막 날 이후의 칸은 null로 채워,
 * 모든 주가 7칸이 되도록 맞춥니다.
 *
 * @param year 생성할 연도 (예: 2026)
 * @param month 생성할 월 (1 ~ 12)
 * @returns 일요일부터 시작하는 주 단위 달력 배열.
 *          각 원소는 날짜(1 ~ 31) 또는 빈 칸을 뜻하는 null입니다
 */
export function buildWeeks(year: number, month: number): Week[] {
  const firstDayIndex = new Date(year, month - 1, 1).getDay(); // 1일의 요일 (일=0)
  const daysInMonth = new Date(year, month, 0).getDate(); // 이번 달 마지막 날

  const cells: (number | null)[] = [
    ...Array(firstDayIndex).fill(null), // 1일 앞의 빈 칸
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1), // 1 ~ 말일
  ];
  while (cells.length % 7 !== 0) cells.push(null); // 마지막 주 뒤쪽 빈 칸

  const weeks: Week[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

// 연도와 월을 키로 하여 미리 계산된 weeks를 담아두는 캐시 맵
const calendarCache = new Map<string, Week[]>();

/**
 * 특정 연·월의 달력을 캐시에서 가져오거나, 없으면 생성해 반환합니다.
 *
 * 현재 달을 캐시에 저장한 뒤 이전 2개월 달력도 미리 계산해 두므로,
 * 이전 달로 이동할 때 달력을 다시 계산하지 않아도 됩니다.
 *
 * @param year 조회할 연도 (예: 2026)
 * @param month 조회할 월 (1 ~ 12)
 * @returns 해당 연·월의 주 단위 달력 배열
 */
export function getCachedWeeks(year: number, month: number): Week[] {
  const cacheKey = `${year}-${month}`;

  // 1. 이미 캐시에 있으면 바로 반환
  if (calendarCache.has(cacheKey)) {
    return calendarCache.get(cacheKey)!;
  }

  // 2. 없다면 현재 달을 먼저 캐시에 저장
  const weeks = buildWeeks(year, month);
  calendarCache.set(cacheKey, weeks);

  // 3. 들어온 month 기준 -1개월, -2개월까지 계산해서 미리 캐시에 집어넣기
  let targetYear = year;
  let targetMonth = month;

  for (let i = 0; i < 2; i++) {
    targetMonth -= 1;
    if (targetMonth < 1) {
      targetMonth = 12;
      targetYear -= 1;
    }

    const pastKey = `${targetYear}-${targetMonth}`;
    // 캐시에 아직 없을 때만 생성해서 저장
    if (!calendarCache.has(pastKey)) {
      const pastWeeks = buildWeeks(targetYear, targetMonth);
      calendarCache.set(pastKey, pastWeeks);
    }
  }

  return weeks;
}
