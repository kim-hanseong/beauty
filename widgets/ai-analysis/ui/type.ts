export * from "../../../app/api/gemini/skin/goals";

export type Pair = [number, number] | null; // [지난주, 이번 주]

export interface InputStats {
  weekly: { score: Pair; sleep: Pair; stress: Pair } | null;
  pattern: {
    metric: "stress";
    low: { range: string; days: number; avgScore: number };
    high: { range: string; days: number; avgScore: number };
    totalDays: number;
  } | null;
  recordedDays: number;
}

/** POST 응답의 data */
export interface AiEvaluationData {
  result: import("../../../app/api/gemini/skin/goals").EvaluationResult;
  inputStats: InputStats;
  inputHash: string;
  promptVersion: string;
}

export type EvaluationStatus = "idle" | "loading" | "error" | "done";
