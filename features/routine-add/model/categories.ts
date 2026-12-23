export const ROUTINE_CATEGORIES = [
  { key: "cleanser", label: "클렌저", color: "#5f8f7e" },
  { key: "toner", label: "토너", color: "#4f8fb0" },
  { key: "serum", label: "세럼", color: "#9a7ab8" },
  { key: "cream", label: "크림", color: "#c48f5a" },
  { key: "sunscreen", label: "선크림", color: "#c9971f" },
] as const;

export type RoutineCategory = (typeof ROUTINE_CATEGORIES)[number]["key"];

export const getCategory = (key: RoutineCategory) =>
  ROUTINE_CATEGORIES.find((c) => c.key === key)!;
