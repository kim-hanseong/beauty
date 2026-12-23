export interface MonthRecord {
  date: string; // "2026-11-06"
  condition: number; // 1~5
}

export function toRecordMap(
  data: MonthRecord[] | undefined,
  year: number,
  month: number,
): Map<number, number> {
  const map = new Map<number, number>();
  if (!data) return map;

  const prefix = `${year}-${String(month).padStart(2, "0")}-`; // "2026-11-"

  for (const item of data) {
    if (!item.date.startsWith(prefix)) continue; // placeholder로 남은 이전 달 데이터를 걸러냄
    if (typeof item.condition !== "number") continue; // null이나 이상한 값 방어

    const day = Number(item.date.slice(8, 10)); // "2026-11-06" → 6
    if (day >= 1 && day <= 31) map.set(day, item.condition);
  }
  return map;
}
