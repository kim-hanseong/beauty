import { useCallback, useState } from "react";
import { AiEvaluationData } from "../ui/type";
import { SkinProfile } from "@/shared/type/user";
import { SkinRecordData } from "@/entities/skin-record/model";
import { SavedSkinRecord } from "@/shared/type/saveRecord";

type NumericMetricKey = "condition" | "sleepHours" | "stressScore";

interface UseWeeklyAiAnalysisParams {
  profile: SkinProfile;
  skinGraph?: SkinRecordData[];
  savedRecords?: SavedSkinRecord[];
  dateRange?: [string, string];
  averageData: (metric: NumericMetricKey, records: unknown[]) => number | null;
  saveAnalysis: (payload: SavedSkinRecord) => void | Promise<unknown>;
  onSuccess?: (data: AiEvaluationData) => void;
}

export function useWeeklyAiAnalysis({
  profile,
  skinGraph,
  savedRecords,
  dateRange,
  averageData,
  saveAnalysis,
  onSuccess,
}: UseWeeklyAiAnalysisParams) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SavedSkinRecord | null>(
    null,
  );

  const runWeeklyAiAnalysis = useCallback(async () => {
    const targetRecords =
      Array.isArray(skinGraph) && skinGraph.length > 0 ? skinGraph : [];
    try {
      setIsAnalyzing(true);
      setHasError(false);

      // DB 레코드 배열을 API가 쓰는 형태로 매핑
      const mappedRecords = targetRecords.map((item: SkinRecordData) => ({
        ...item,
        date: item.date ?? item.created_at ?? "",
        sleepHours: item.sleepHours ?? 0,
        stressScore: item.stressScore ?? 0,
        breakfast: item.breakfast ?? "",
        lunch: item.lunch ?? "",
        dinner: item.dinner ?? "",
        snack: item.snack ?? "",
        routineAm: Array.isArray(item.routineAm) ? item.routineAm : [],
        routinePm: Array.isArray(item.routinePm) ? item.routinePm : [],
        tags: Array.isArray(item.note) ? item.note : [],
        note: item.note ?? "",
        photos: Array.isArray(item.photos) ? item.photos : [],
      }));

      const payload = {
        profile,
        weeklyRecords: mappedRecords,
        prevSkinData: savedRecords ?? null,
      };

      const res = await fetch("/api/gemini/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "분석 요청 실패");
      }

      const rawData = json.data;
      if (!rawData || typeof rawData !== "object") {
        throw new Error("분석 데이터가 비어 있습니다.");
      }

      const nextResult = (
        rawData?.result && typeof rawData.result === "object"
          ? rawData.result
          : rawData
      ) as SavedSkinRecord;

      setAnalysisResult(nextResult);

      const statsSource = Array.isArray(skinGraph) ? skinGraph : targetRecords;

      await saveAnalysis({
        ...nextResult,
        condition: averageData("condition", statsSource),
        sleepHours: averageData("sleepHours", statsSource),
        stressScore: averageData("stressScore", statsSource),
        headline: nextResult.headline ?? "",
        observations: nextResult.observations ?? [],
        suggestions: nextResult.suggestions ?? [],
        summary: nextResult.summary ?? "",
        keep: nextResult.keptSuggestionPraise ?? [],
        date: dateRange,
      });
    } catch (error: unknown) {
      console.error("Weekly Skin Analysis API Error:", error);
      setHasError(true);
      alert(
        error instanceof Error
          ? error.message
          : "AI 분석 중 오류가 발생했습니다.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [
    averageData,
    dateRange,
    onSuccess,
    profile,
    saveAnalysis,
    savedRecords,
    skinGraph,
  ]);

  const resetAnalysis = useCallback(() => {
    setAnalysisResult(null);
    setHasError(false);
  }, []);

  return {
    isAnalyzing,
    hasError,
    analysisResult,
    setAnalysisResult,
    resetAnalysis,
    handleWeeklyAiAnalysis: runWeeklyAiAnalysis,
  };
}
