export type WeeklyGoalField =
  | "routineAm"
  | "routinePm"
  | "breakfast"
  | "lunch"
  | "dinner"
  | "snack"
  | "sleepHours"
  | "stressScore"
  | "photos";

export interface ObservationItem {
  date?: string;
  field?: WeeklyGoalField;
  text: string;
  startEmotion: string;
  endEmotion: string;
}

export type SuggestMapByField = Partial<
  Record<WeeklyGoalField, SuggestionItem>
>;

export interface SuggestionItem {
  id?: string | number;
  field?: WeeklyGoalField;
  step?: string;
  stepLabel?: string;
  title?: string;
  item?: string;
  reason?: string;
  ingredients?: string;
  startEmotion: string;
  endEmotion: string;
}

export type UsageWeekLabel = `${number}주차` | "1주차 이상" | "확인 필요";

export interface SpacedSentence {
  text: string;
  expression?: string;
  startEmotion: string;
  endEmotion: string;
}

export interface dayMents {
  day: number;
  text: string;
  startEmotion: string;
  endEmotion: string;
}

export interface Quest {
  id: string;
  item: string;
  field: string;
  dayMents: dayMents[];
}

export interface SavedSkinRecord {
  id?: number | string;
  created_at?: string;
  user_id?: string;
  headline?: SpacedSentence | string;
  summary?: SpacedSentence | string;
  observations?: ObservationItem[];
  suggestions?: SuggestionItem[];
  condition: number | null;
  sleepHours: number | null;
  stressScore: number | null;
  date?: [string, string] | undefined;
  q?: Quest;
}

export function getErrorStatusOrCode(
  err: unknown,
): number | string | undefined {
  if (typeof err !== "object" || err === null) {
    return undefined;
  }

  const record = err as { status?: unknown; code?: unknown };
  if (typeof record.status === "number" || typeof record.status === "string") {
    return record.status;
  }
  if (typeof record.code === "number" || typeof record.code === "string") {
    return record.code;
  }

  return undefined;
}
