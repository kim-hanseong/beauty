// src/shared/constants/modalKeys.ts

export const STORAGE_KEYS = {
  STORAGE_DRAFT_KEY: "record-log",
  STORAGE_WEATHER_KEY: "weather",
} as const;

// 타입으로도 쓸 수 있게 추출
export type ModalKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
