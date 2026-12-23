export function formatShortDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length < 3) return dateStr;

  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!month || !day) return dateStr;
  return `${month}/${day}`;
}
