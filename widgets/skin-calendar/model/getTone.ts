import { MetricType } from "@/shared/type/graph";

export const getTone = (m: MetricType, v: number) => {
  if (m === "score") return v >= 4 ? "ok" : v === 3 ? "mid" : "warn";
  if (m === "sleep") return v >= 7 ? "ok" : v >= 6 ? "mid" : "warn";
  return v <= 2 ? "t-ok" : v === 3 ? "mid" : "warn";
};
