// model/calendar.ts
export type Week = (number | null)[];

export function buildWeeks(year: number, month: number): Week[] {
  const firstDayIndex = new Date(year, month - 1, 1).getDay(); // 1일의 요일 (일=0)
  const daysInMonth = new Date(year, month, 0).getDate(); // 다음 달 0일 = 이번 달 마지막 날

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
