import { EMOTIONS, type Emotion } from "@/features/charactor/ui/Character";

/**
 * 문자열이 유효한 감정값인지 확인합니다.
 * 키는 startEmotion·endEmotion으로 고정돼 있어 값만 검증하면 됩니다.
 *
 * @param value - AI 응답의 감정 문자열
 * @param fallback - 유효하지 않을 때 쓸 감정
 * @returns 검증된 감정값
 */
function toEmotion(value: string | undefined, fallback: Emotion): Emotion {
  if (value && (EMOTIONS as readonly string[]).includes(value)) {
    return value as Emotion;
  }
  return fallback;
}

/**
 * 제안 달성 시 재생할 캐릭터 시작·종료 감정을 꺼냅니다.
 *
 * @param suggestion - 달성한 AI 제안
 * @returns 시작 감정과 종료 감정
 */
export function resolveSuggestionEmotions(suggestion: {
  startEmotion?: string;
  endEmotion?: string;
}): { startEmotion: Emotion; endEmotion: Emotion } {
  return {
    startEmotion: toEmotion(suggestion.startEmotion, "neutral"),
    endEmotion: toEmotion(suggestion.endEmotion, "joy"),
  };
}
