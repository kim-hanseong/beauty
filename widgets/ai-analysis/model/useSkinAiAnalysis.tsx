// entities/skin-record/model/useSkinAiAnalysis.ts
import { SkinRecordData } from "@/entities/skin-record/model";
import { useState } from "react";

interface Persona {
  name: string;
  roleTag: string;
}

export function useSkinAiAnalysis({
  skingraph,
}: {
  skingraph: SkinRecordData[];
}) {
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const requestWeeklyAnalysis = async (skingraph: any[]) => {
    if (!Array.isArray(skingraph) || skingraph.length === 0) {
      alert("분석할 주간 기록이 없습니다.");
      return;
    }

    try {
      setIsAnalyzing(true);
      setAiError(null);

      const payload = {
        weeklyRecords: skingraph,
        persona: { name: "독설가 피부 장인", roleTag: "깐깐한 마스터" },
      };

      const response = await fetch("/api/gemini/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        console.error("서버가 HTML 에러를 반환함:\n", responseText);
        throw new Error(`서버 오류 발생 (상태 코드: ${response.status})`);
      }

      if (!response.ok) {
        throw new Error(
          result?.error || `서버 오류 발생 (상태 코드: ${response.status})`,
        );
      }

      setAnalysisResult(result.data);
    } catch (error: any) {
      console.error("AI 분석 요청 에러:", error.message);
      setAiError(error.message);
      alert(error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return {
    analysisResult,
    isAnalyzing,
    aiError,
    requestWeeklyAnalysis,
  };
}
