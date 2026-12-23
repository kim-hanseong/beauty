/* ------------------------------------------------------------------
 * 필드 이름표(tag): 기록 폼(SkinRecordData)의 키와 같은 이름을 쓴다.
 * AI가 만드는 모든 항목(관찰, 제안, 목표)은 맨 앞에 field 를 달고 나온다.
 * field 가 곧 "어느 기록 컴포넌트에 들어가는지"를 결정한다.
 * ------------------------------------------------------------------ */

export const MEAL_FIELDS = ["breakfast", "lunch", "dinner", "snack"] as const;
export const ROUTINE_FIELDS = ["routineAm", "routinePm"] as const;
export const GOAL_FIELDS = [
  ...ROUTINE_FIELDS,
  ...MEAL_FIELDS,
  "sleepHours",
  "stressScore",
  "photos",
] as const;
export const SUGGESTION_FIELDS = [...MEAL_FIELDS, ...ROUTINE_FIELDS] as const;
export const OBSERVATION_FIELDS = [
  ...GOAL_FIELDS,
  "condition",
  "selectedTags",
] as const;

export type MealField = (typeof MEAL_FIELDS)[number];
export type RoutineField = (typeof ROUTINE_FIELDS)[number];
export type GoalField = (typeof GOAL_FIELDS)[number];
export type SuggestionField = (typeof SUGGESTION_FIELDS)[number];
export type ObservationField = (typeof OBSERVATION_FIELDS)[number];

export const FIELD_LABEL: Record<ObservationField, string> = {
  breakfast: "아침 식사",
  lunch: "점심 식사",
  dinner: "저녁 식사",
  snack: "간식",
  routineAm: "아침 루틴",
  routinePm: "저녁 루틴",
  sleepHours: "수면",
  stressScore: "스트레스",
  photos: "사진",
  condition: "컨디션",
  selectedTags: "태그",
};

export const isMealField = (f: string): f is MealField =>
  (MEAL_FIELDS as readonly string[]).includes(f);
export const isRoutineField = (f: string): f is RoutineField =>
  (ROUTINE_FIELDS as readonly string[]).includes(f);

/* ---------- 결과 타입 (field 가 항상 첫 번째 키) ---------- */
export interface Observation {
  field: ObservationField;
  date: string;
  text: string;
}

export interface Suggestion {
  id: string; // 코드에서 `${field}-${n}` 으로 생성 (AI는 만들지 않음)
  field: SuggestionField;
  title: string;
  item: string; // 해당 기록 칸에 넣을 항목 (예: 수분 에센스, 채소 반찬)
  reason: string;
  stepLabel: string; // 루틴일 때 위치. 예: "토너 다음". 아니면 ""
  ingredients: string[]; // 루틴일 때 성분. 식단이면 []
  addable: boolean;
}

export interface WeeklyGoal {
  id: string;
  field: GoalField;
  title: string;
  item: string;
  threshold: number; // sleepHours: 이상, stressScore: 이하. 그 외 0
  daysPerWeek: number;
  reason: string;
}

export interface EvaluationResult {
  headline: string;
  summary: string;
  observations: Observation[];
  suggestions: Suggestion[];
}

/** 카드/기록 컴포넌트에서 쓰는 분리 헬퍼 */
export function splitSuggestions(list: Suggestion[]) {
  return {
    meals: list.filter((s) => isMealField(s.field)),
    cosmetics: list.filter((s) => isRoutineField(s.field)),
  };
}

export function byField<T extends { field: string }>(list: T[]) {
  const map: Record<string, T[]> = {};
  list.forEach((x) => (map[x.field] ??= []).push(x));
  return map as Partial<Record<T["field"], T[]>>;
}

/* ---------- 대화(챗봇) 문장을 field 로 분류하는 보조 함수 ---------- */
const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

export function classifyGoalField(text: string): GoalField | null {
  const t = text.replace(/\s+/g, "");
  const morning = has(t, ["아침"]);
  const night = has(t, ["저녁", "밤", "자기전"]);

  if (
    has(t, [
      "세안",
      "클렌징",
      "토너",
      "세럼",
      "에센스",
      "크림",
      "선크림",
      "팩",
      "바르",
    ])
  ) {
    if (night && !morning) return "routinePm";
    if (morning && !night) return "routineAm";
    return null;
  }
  if (has(t, ["수면", "잠", "자기"])) return "sleepHours";
  if (has(t, ["스트레스", "명상", "휴식"])) return "stressScore";
  if (has(t, ["사진"])) return "photos";
  if (has(t, ["먹", "챙겨", "섭취", "마시", "드시"])) {
    if (has(t, ["간식", "커피", "음료", "디저트"])) return "snack";
    if (has(t, ["점심"])) return "lunch";
    if (night) return "dinner";
    if (morning) return "breakfast";
  }
  return null;
}

/* ---------- 달성 여부 자동 판정 (DB null 안전) ---------- */
export type DayLike = Partial<{
  date: string;
  routineAm: string[] | null;
  routinePm: string[] | null;
  breakfast: string | null;
  lunch: string | null;
  dinner: string | null;
  snack: string | null;
  sleepHours: number | null;
  stressScore: number | null;
  photos: string[] | null;
}>;

const norm = (s: string) => s.replace(/\s+/g, "").toLowerCase();

export function isGoalDone(goal: WeeklyGoal, day: DayLike): boolean {
  const item = norm(goal.item ?? "");
  switch (goal.field) {
    case "routineAm":
    case "routinePm": {
      const list = day[goal.field] ?? [];
      return item ? list.some((s) => norm(s).includes(item)) : list.length > 0;
    }
    case "breakfast":
    case "lunch":
    case "dinner":
    case "snack": {
      const text = norm(day[goal.field] ?? "");
      return item ? text.includes(item) : text.length > 0;
    }
    case "sleepHours": {
      const v = day.sleepHours ?? 0;
      return v > 0 && v >= goal.threshold; // 0은 미입력
    }
    case "stressScore": {
      const v = day.stressScore ?? 0;
      return v > 0 && v <= goal.threshold; // 0은 미입력
    }
    case "photos":
      return (day.photos?.length ?? 0) > 0;
  }
}

export function evaluateGoal(goal: WeeklyGoal, weekRecords: DayLike[]) {
  const days = weekRecords.map((r) => ({
    date: r.date ?? "",
    done: isGoalDone(goal, r),
  }));
  const achieved = days.filter((d) => d.done).length;
  return {
    achieved,
    target: goal.daysPerWeek,
    isMet: achieved >= goal.daysPerWeek,
    days,
  };
}

/** 루틴 제안/목표의 item 을 폼 루틴 목록에 중복 없이 추가 */
export function addItemToRoutine(item: string, current: string[] = []) {
  if (!item) return current;
  return current.some((s) => norm(s) === norm(item))
    ? current
    : [...current, item];
}
