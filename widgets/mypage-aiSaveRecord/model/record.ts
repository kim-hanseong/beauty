import { SavedSkinRecord } from "@/shared/type/saveRecord";

export type Observation = { date: string; text: string; field: string };

export type Suggestion = {
  id: string;
  item: string;
  field: string;
  title: string;
  reason: string;
};

export type Report = {
  id: number;
  date: [string, string]; // ['2026-11-22', '2026-11-28']
  headline: string;
  summary: string;
  sleepHours: string;
  stressScore: string;
  condition: string;
  observations: Observation[];
  suggestions: Suggestion[];
  check?: boolean;
  Keep?: unknown;
  created_at?: string;
};

/** 경고 기준 — 앱 기준에 맞게 조정하세요 */
export const WARN = { sleepLow: 6, stressHigh: 3.5, conditionLow: 2 };

export const FIELD_LABEL: Record<string, string> = {
  routineAm: "아침 루틴",
  routinePm: "저녁 루틴",
  sleepHours: "수면",
  stressScore: "스트레스",
  breakfast: "아침 식사",
  snack: "간식",
};

export const fieldLabel = (f: string) => FIELD_LABEL[f] ?? f;

/** '2026-11-22' -> '11/22' */
export const shortDate = (d: string) => {
  const [, m, day] = d.split("-");
  return `${Number(m)}/${Number(day)}`;
};

export const rangeLabel = ([s, e]: [string, string]) =>
  `${shortDate(s)} – ${shortDate(e)}`;

export function getFlags(r: SavedSkinRecord) {
  return {
    sleepLow: Number(r.sleepHours) < WARN.sleepLow,
    stressHigh: Number(r.stressScore) >= WARN.stressHigh,
    conditionLow: Number(r.condition) <= WARN.conditionLow,
  };
}
