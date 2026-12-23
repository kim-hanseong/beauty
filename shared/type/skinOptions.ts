export const SKIN_TYPE_OPTIONS = [
  "건성",
  "지성",
  "복합성",
  "중성",
  "민감성",
  "잘 모르겠어요",
] as const;

export type SkinType = (typeof SKIN_TYPE_OPTIONS)[number];
export type SkinTypes = SkinType[];

export const SKIN_CONCERN_OPTIONS = [
  "여드름",
  "피부결",
  "모공",
  "붉은기",
  "건조함",
  "유분",
  "색소침착",
  "탄력",
  "민감함",
] as const;

export type SkinConcern = (typeof SKIN_CONCERN_OPTIONS)[number];

export const SUGGESTED_INGREDIENTS = [
  "히알루론산",
  "글리세린",
  "판테놀",
  "세라마이드",
  "스쿠알란",
  "콜레스테롤",
  "병풀추출물(시카)",
  "마데카소사이드",
  "알란토인",
  "AHA/BHA",
  "PHA",
  "나이아신아마이드",
  "비타민C",
  "레티놀",
  "바쿠치올",
  "알코올",
  "향료",
  "파라벤",
  "에센셜 오일",
] as const;

export type SuggestedIngredient = (typeof SUGGESTED_INGREDIENTS)[number];

export const COSMETIC_CATEGORY_OPTIONS = [
  "전체",
  "클렌저",
  "토너",
  "세럼",
  "크림",
  "선크림",
  "팩",
] as const;

export type CosmeticCategory = (typeof COSMETIC_CATEGORY_OPTIONS)[number];

export const GENDER_OPTIONS = ["여성", "남성", "기타"] as const;
export type Gender = (typeof GENDER_OPTIONS)[number];

export const AGE_GROUP_OPTIONS = [
  "전체",
  "10대",
  "20대",
  "30대",
  "40대",
  "50대",
  "60대 이상",
] as const;

export type AgeGroup = (typeof AGE_GROUP_OPTIONS)[number];
export type AgeGroupValue = Exclude<AgeGroup, "전체">;

export type SkinMetric = "score" | "sleep" | "stress";
export type LoginProvider = "kakao" | "github" | "google";
