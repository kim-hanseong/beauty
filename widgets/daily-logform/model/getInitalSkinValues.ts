// 1. 필요한 타입 정의 (프로젝트 내 타입 경로에 맞게 수정해주세요)

import { SkinRecordData } from "@/entities/skin-record/model";
import { STORAGE_KEYS } from "@/shared/lib/storageKeys";

/**
 * 로컬스토리지의 임시 저장 데이터를 우선 확인하고,
 * 없으면 서버에서 전달받은 skinData 또는 기본값을 반환합니다.
 * @param skinData 서버에서 조회한 기존 스킨 기록 데이터
 */

const EMPTY_SKIN_VALUES: SkinRecordData = {
  sleepHours: 0,
  stressScore: 0,
  condition: 0,
  breakfast: "",
  lunch: "",
  dinner: "",
  snack: "",
  routineAm: [],
  routinePm: [],
  note: [],
  noteinfo: "",
  date: "",
};
export function getInitialSkinValues(
  selectedDate: string,
  skinData?: SkinRecordData | null,
): SkinRecordData {
  if (typeof window !== "undefined") {
    try {
      const rawDraft = localStorage.getItem(STORAGE_KEYS.STORAGE_DRAFT_KEY);
      // const savedDraft = localStorage.getItem(STORAGE_KEYS.STORAGE_DRAFT_KEY) as Partial<SkinRecordData>;;
      if (rawDraft) {
        const savedDraft = JSON.parse(rawDraft) as Partial<SkinRecordData>;
        // console.log(rawDraft);
        if (savedDraft.date === selectedDate) {
          return {
            ...savedDraft,
            date: selectedDate,
          };
        }
        return EMPTY_SKIN_VALUES;
      }
    } catch (e) {
      console.error("임시 저장 데이터를 불러오는 중 오류 발생:", e);
    }
  }

  // 임시 데이터가 없으면 서버 데이터(skinData) 또는 기본값 사용
  return {
    sleepHours: skinData?.sleepHours ?? 0,
    stressScore: skinData?.stressScore ?? 0,
    condition: skinData?.condition ?? 0,
    breakfast: skinData?.breakfast ?? "",
    lunch: skinData?.lunch ?? "",
    dinner: skinData?.dinner ?? "", // 오타가 있다면 추후 dinnser -> dinner로 확인해보세요!
    snack: skinData?.snack ?? "",
    routineAm: Array.isArray(skinData?.routineAm) ? skinData.routineAm : [],
    routinePm: Array.isArray(skinData?.routinePm) ? skinData.routinePm : [],
    photos: skinData?.photos ?? [],
    note: skinData?.note ?? [],
    noteinfo: "",
    date: skinData?.date,
  };
}
