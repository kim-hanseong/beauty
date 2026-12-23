const FIELD_LABEL_MAP: Record<string, string> = {
  // 루틴 / 세안
  routineAm: "아침 세안",
  routinePm: "저녁 세안",
  am: "아침 세안",
  pm: "저녁 세안",

  // 식단
  breakfast: "아침",
  lunch: "점심",
  dinner: "저녁",
  snack: "간식",

  // 컨디션 / 기록
  sleepHours: "수면",
  sleep: "수면",
  stressScore: "스트레스",
  stress: "스트레스",
  photos: "사진",
  condition: "컨디션",
  selectedTags: "태그",
};

export const mapFieldLabel = (field?: string | null): string => {
  if (!field) return "";
  const trimmed = field.trim();
  return (
    FIELD_LABEL_MAP[trimmed] ??
    FIELD_LABEL_MAP[trimmed.toLowerCase()] ??
    trimmed
  );
};

export const getSuggestionTag = (field?: string | null): string => {
  const mapped = mapFieldLabel(field);
  return mapped || "제안";
};
