type NumericMetricKey = "sleepHours" | "stressScore" | "condition";

export const averageData = (
  key: NumericMetricKey,
  items?: unknown[],
): number => {
  if (!Array.isArray(items) || items.length === 0) return 0;

  const nums = items
    .map((item) => (item as Partial<Record<NumericMetricKey, unknown>>)?.[key])
    .filter(
      (val): val is number => typeof val === "number" && !Number.isNaN(val),
    );

  if (nums.length === 0) return 0;

  const sum = nums.reduce((acc, cur) => acc + cur, 0);
  return Math.round((sum / nums.length) * 10) / 10;
};
