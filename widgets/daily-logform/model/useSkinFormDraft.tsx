import { SkinRecordData } from "@/entities/skin-record/model";
import { useEffect } from "react";
import { UseFormReturn } from "react-hook-form";

interface UseSkinFormDraftProps {
  methods: UseFormReturn<SkinRecordData>; // react-hook-form의 전체 methods 객체
  skinData?: SkinRecordData | null;
  storageKey: string; // 로컬 스토리지 키
}

export function useSkinFormDraft({
  methods,
  skinData,
  storageKey,
}: UseSkinFormDraftProps) {
  const { watch, reset } = methods;
  const formValues = watch();

  // 1. formValues가 바뀔 때마다 로컬스토리지에 실시간 임시 저장
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(formValues));
    } catch (e) {
      console.error("임시 저장 중 오류 발생:", e);
    }
  }, [formValues, storageKey]);

  // 2. 서버 데이터가 들어왔을 때, 임시 저장된 데이터가 없으면 서버 데이터로 폼 초기화
  useEffect(() => {
    if (!skinData) return;

    try {
      const savedDraft = localStorage.getItem(storageKey);
      if (!savedDraft) {
        reset({
          sleepHours: skinData.sleepHours ?? 0,
          stressScore: skinData.stressScore ?? 0,
          condition: skinData.condition ?? 0,
          breakfast: skinData.breakfast ?? "",
          lunch: skinData.lunch ?? "",
          dinner: skinData.dinner ?? "",
          snack: skinData.snack ?? "",
          routineAm: Array.isArray(skinData.routineAm)
            ? skinData.routineAm
            : [],
          routinePm: Array.isArray(skinData.routinePm)
            ? skinData.routinePm
            : [],
          // photos: skinData.photos ?? [],
          note: skinData.note ?? [],
          noteinfo: skinData.noteinfo ?? "",
          date: skinData.date,
        });
      }
    } catch (e) {
      console.error("임시 저장 확인 중 오류 발생:", e);
    }
  }, [skinData, reset, storageKey]);
}
