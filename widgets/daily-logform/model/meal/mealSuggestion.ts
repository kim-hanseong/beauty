import type { MealSlot } from "@/entities/skin-record/model";
import { SuggestMapByField } from "@/shared/type/saveRecord";

export const MEAL_SLOTS = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
] as const satisfies readonly MealSlot[];

export type MealValues = Record<MealSlot, string>;
export type MealCheckedState = Record<MealSlot, boolean>;

export const EMPTY_MEAL_CHECKED_STATE: MealCheckedState = {
  breakfast: false,
  lunch: false,
  dinner: false,
  snack: false,
};

/**
 * 제안 항목 문장을 비교용 단어 목록으로 바꿉니다.
 *
 * @param item - AI 제안의 기준 항목. 없으면 빈 목록
 * @returns 소문자로 정리한 단어 목록
 */
export function toSuggestionWords(item?: string): string[] {
  if (!item) return [];

  return item
    .split(/\s+/)
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * 입력한 식단에 제안 단어가 하나도 들어 있지 않은지 확인합니다.
 * "피하기" 제안의 달성 판정입니다. 빈 입력은 달성으로 보지 않습니다.
 *
 * @param value - 사용자가 입력한 식단
 * @param suggestionWords - 제안 기준 단어 목록
 * @returns 입력이 있고 제안 단어가 모두 없을 때만 true
 */
export function isMissingSuggestionWords(
  value: string,
  suggestionWords: string[],
): boolean {
  const normalizedValue = value.trim().toLowerCase();
  if (!normalizedValue || suggestionWords.length === 0) return false;

  return !suggestionWords.some((word) => normalizedValue.includes(word));
}

/**
 * 네 끼 전체의 제안 달성 상태를 한 번에 계산합니다.
 *
 * @param values - 끼니별 입력값
 * @param suggestByField - 필드별 AI 제안
 * @returns 끼니별 달성 여부
 */
export function createMealCheckedState(
  values: MealValues,
  suggestByField: SuggestMapByField,
): MealCheckedState {
  return Object.fromEntries(
    MEAL_SLOTS.map((slot) => [
      slot,
      isMissingSuggestionWords(
        values[slot],
        toSuggestionWords(suggestByField[slot]?.item),
      ),
    ]),
  ) as MealCheckedState;
}

/**
 * 직전 상태와 비교해 이번에 새로 달성된 끼니만 찾습니다.
 * 제안 자체가 바뀐 끼니는 사용자가 달성한 것이 아니므로 제외합니다.
 *
 * @param prev - 직전 달성 상태와 제안 키
 * @param next - 현재 달성 상태와 제안 키
 * @returns 같은 제안 안에서 false에서 true로 바뀐 끼니 목록
 */
export function getNewlyCheckedMealSlots(
  prev: { checked: MealCheckedState; keys: Record<MealSlot, string> },
  next: { checked: MealCheckedState; keys: Record<MealSlot, string> },
): MealSlot[] {
  return MEAL_SLOTS.filter(
    (slot) =>
      prev.keys[slot] === next.keys[slot] &&
      !prev.checked[slot] &&
      next.checked[slot],
  );
}

/**
 * 끼니별 제안이 같은 제안인지 비교할 키를 만듭니다.
 * 제안 id가 없으면 기준 항목 문장으로 대신합니다.
 *
 * @param suggestByField - 필드별 AI 제안
 * @returns 끼니별 제안 키
 */
export function createMealSuggestionKeys(
  suggestByField: SuggestMapByField,
): Record<MealSlot, string> {
  return Object.fromEntries(
    MEAL_SLOTS.map((slot) => {
      const suggestion = suggestByField[slot] as
        | { id?: string | number; item?: string }
        | undefined;
      return [slot, String(suggestion?.id ?? suggestion?.item ?? "none")];
    }),
  ) as Record<MealSlot, string>;
}
