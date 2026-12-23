import {
  CosmeticCategory,
  SkinConcern,
  SuggestedIngredient,
} from "@/shared/type/SkinConcern";

export type RoutineTab = "am" | "pm";
export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

// 2. 식단 기록 타입
export interface MealLog {
  breakfast: string;
  lunch: string;
  dinner: string;
  snack?: string; // 간식 필드가 필요할 경우 대비
}

export interface SkinProductBase {
  id?: number;
  title: string;
  ingredients?: SuggestedIngredient[];
  category?: CosmeticCategory;
  image_url?: string;
  brand?: string;
  totalCount: number;
  streakCount: number;
}

export interface SkinProductBase {
  id?: number;
  title: string;
  ingredients?: SuggestedIngredient[];
  category?: CosmeticCategory;
  image_url?: string;
  brand?: string;
  totalCount: number;
  streakCount: number;
}

// 3. 피부 기록 전체 데이터 타입 (모달, 상세조회, DB 연동 등에서 공용으로 사용)
export interface SkinRecordData {
  created_at?: string;
  date?: string;
  sleepHours?: number; // 수면 시간
  stressScore?: number; // 스트레스 지수
  routineAm?: SkinProductBase[]; // 아침 세안 루틴 배열
  routinePm?: SkinProductBase[]; // 저녁 세안 루틴 배열
  photos?: string[]; // 사진 URL 배열 또는 경로
  note?: SkinConcern[]; // 메모
  breakfast?: string; // 아침 식단
  lunch?: string; // 점심 식단
  dinner?: string; // 저녁 식단 (DB 컬럼명 확인 필요: dinner 등)
  snack?: string; // 간식
  condition?: number; // 피부 컨디션
  noteinfo?: string;
}

export interface skinRoutine {
  id: number;
  title: string;
  average: string;
  startData: string;
  totalCount: number;
  ingredients: SuggestedIngredient[];
  streakCount: number;
  startAverage: string;
}

export interface skinRoutineEdit {
  id: number;
  routineAm: skinRoutine;
  routinePm: skinRoutine;
  date: string;
}
