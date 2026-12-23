export function formatMonthDay(dateStr: string): string {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;

  const month = Number(match[2]);
  const day = Number(match[3]);

  return `${month}월 ${day}일`;
}
