import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { addSkinSaveRecord } from "@/entities/skin-record/api/saveRecord";
import type { SkinRecordData } from "@/entities/skin-record/model";
import { queryKeys } from "@/shared/lib/querykeys";
import {
  ObservationItem,
  SpacedSentence,
  SuggestionItem,
} from "@/shared/type/saveRecord";
import {
  CharacterEmotion,
  ExpressiveObservationItem,
  ExpressiveSuggestionItem,
  NormalizedSkinAnalysisResult,
  WeeklyMentGroup,
} from "@/app/api/gemini/skin/route";

export interface AddSkinAnalysisInput extends Partial<
  Omit<NormalizedSkinAnalysisResult, "headline" | "summary">
> {
  headline?: SpacedSentence | string;
  summary?: SpacedSentence | string;
  datee?: string; // 이번 주 기준 날짜 또는 첫 날짜 (미입력 시 오늘 기준 이번 주 월요일 계산)
}

/** 주어진 날짜(기본값: 오늘)가 속한 주의 첫 번째 날짜(월요일, YYYY-MM-DD) 반환 */
function getFirstDayOfCurrentWeek(baseDateInput?: string): string {
  const parsed = baseDateInput ? new Date(baseDateInput) : new Date();
  const base = Number.isNaN(parsed.getTime()) ? new Date() : parsed;

  // 로컬 시간 기준 월요일(1) ~ 일요일(0 -> 7) 오프셋 계산
  const day = base.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + diffToMonday,
  );

  const yyyy = monday.getFullYear();
  const mm = String(monday.getMonth() + 1).padStart(2, "0");
  const dd = String(monday.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function normalizeSentencePayload(
  raw: unknown,
  fallbackStart: CharacterEmotion = "nomal",
  fallbackEnd: CharacterEmotion = "joy",
): SpacedSentence {
  if (typeof raw === "object" && raw !== null) {
    const o = raw as Record<string, unknown>;
    return {
      text: typeof o.text === "string" ? o.text.trim() : "",
      startEmotion:
        typeof o.startEmotion === "string"
          ? (o.startEmotion as CharacterEmotion)
          : fallbackStart,
      endEmotion:
        typeof o.endEmotion === "string"
          ? (o.endEmotion as CharacterEmotion)
          : fallbackEnd,
    };
  }
  if (typeof raw === "string") {
    return {
      text: raw.trim(),
      startEmotion: fallbackStart,
      endEmotion: fallbackEnd,
    };
  }
  return {
    text: "",
    startEmotion: fallbackStart,
    endEmotion: fallbackEnd,
  };
}

export function useAddSkinAnalysisRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AddSkinAnalysisInput) => {
      const datee = getFirstDayOfCurrentWeek(input.datee);

      const headline = normalizeSentencePayload(input.headline, "nomal", "joy");
      const summary = normalizeSentencePayload(
        input.summary,
        "glass",
        "excited",
      );

      const cleanedObservations: ExpressiveObservationItem[] = Array.isArray(
        input.observations,
      )
        ? input.observations
            .filter((item) => item?.field && item?.text)
            .map((item, idx) => {
              const raw = item as unknown as Record<string, unknown>;
              return {
                field: String(item.field).trim() as ObservationItem["field"],
                date: String(item.date ?? "").trim(),
                text: String(item.text).trim(),
                startEmotion:
                  typeof raw.startEmotion === "string"
                    ? (raw.startEmotion as CharacterEmotion)
                    : idx % 2 === 0
                      ? "puzzled"
                      : "surprised",
                endEmotion:
                  typeof raw.endEmotion === "string"
                    ? (raw.endEmotion as CharacterEmotion)
                    : idx % 2 === 0
                      ? "joy"
                      : "excited",
              };
            })
        : [];

      const cleanedSuggestions: ExpressiveSuggestionItem[] = Array.isArray(
        input.suggestions,
      )
        ? input.suggestions
            .filter((item) => item?.field && item?.title && item?.item)
            .map((item, idx) => {
              const raw = item as unknown as Record<string, unknown>;
              const ingredientsList = Array.isArray(item.ingredients)
                ? item.ingredients
                    .map((ing) => String(ing).trim())
                    .filter(Boolean)
                    .slice(0, 3)
                : typeof item.ingredients === "string"
                  ? item.ingredients
                      .split(",")
                      .map((ing) => ing.trim())
                      .filter(Boolean)
                      .slice(0, 3)
                  : [];

              return {
                id:
                  typeof item.id === "string" && item.id.trim().length > 0
                    ? item.id.trim()
                    : `q${idx + 1}`,
                field: String(item.field).trim() as SuggestionItem["field"],
                title: String(item.title).trim(),
                item: String(item.item).trim(),
                reason: String(item.reason ?? "").trim(),
                stepLabel: String(item.stepLabel ?? "").trim(),
                ingredients: ingredientsList,
                addable: Boolean(item.addable),
                startEmotion:
                  typeof raw.startEmotion === "string"
                    ? (raw.startEmotion as CharacterEmotion)
                    : idx % 2 === 0
                      ? "surprised"
                      : "puzzled",
                endEmotion:
                  typeof raw.endEmotion === "string"
                    ? (raw.endEmotion as CharacterEmotion)
                    : idx % 2 === 0
                      ? "excited"
                      : "moved",
              };
            })
        : [];

      const cleanedQ: WeeklyMentGroup[] = Array.isArray(input.q)
        ? input.q.map((group, idx) => {
            const groupId =
              typeof group?.id === "string" && group.id.trim().length > 0
                ? group.id.trim()
                : (cleanedSuggestions[idx]?.id ?? `q${idx + 1}`);
            const dayMents: DayMent[] = Array.isArray(group?.dayMents)
              ? group.dayMents.map((dm) => ({
                  day: Number(dm.day),
                  text: String(dm.text ?? "").trim(),
                  startEmotion:
                    (dm.startEmotion as CharacterEmotion) ?? "neutral",
                  endEmotion: (dm.endEmotion as CharacterEmotion) ?? "joy",
                }))
              : [];

            return {
              id: groupId,
              field: String(
                group?.field ?? "",
              ).trim() as SuggestionItem["field"],
              item: String(group?.item ?? "").trim(),
              dayMents,
            };
          })
        : [];

      const payload = {
        datee,
        headline,
        summary,
        observations: cleanedObservations,
        suggestions: cleanedSuggestions,
        q: cleanedQ,
      };

      const result = await addSkinSaveRecord(
        payload as unknown as Partial<SkinRecordData>,
      );

      if (!result.success) {
        throw new Error(result.error || "분석 결과 저장에 실패했습니다.");
      }

      return result.data;
    },
    onSuccess: () => {
      toast.success("분석 결과가 저장되었습니다!");
      queryClient.invalidateQueries({ queryKey: queryKeys.skin.saveRecord() });
      queryClient.invalidateQueries({ queryKey: ["skin-record"] });
    },
    onError: (err: unknown) => {
      console.error("분석 결과 저장 실패:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "분석 결과 저장 중 오류가 발생했습니다.",
      );
    },
  });
}
