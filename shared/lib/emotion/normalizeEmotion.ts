import { Emotion, EMOTIONS } from "@/features/charactor/ui/Character";

/**
 * 외부 데이터에서 온 감정 값을 Emotion 타입으로 정규화한다.
 * 과거 데이터의 "nomal" 오타는 "neutral"로 바꿔준다.
 *
 * @param val - 정규화할 원본 값
 * @returns 정규화된 감정 값. 문자열이 아니면 undefined
 */
export const normalizeEmotion = (
  val: unknown,
  fallback: Emotion = "neutral",
): Emotion => {
  if (typeof val !== "string" || !val) return fallback;
  if (val === "nomal") return "neutral";
  return (EMOTIONS as readonly string[]).includes(val)
    ? (val as Emotion)
    : fallback;
};
