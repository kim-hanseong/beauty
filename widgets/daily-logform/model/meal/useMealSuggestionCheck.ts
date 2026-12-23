import { useEffect, useRef, useState } from "react";
import type { MealSlot } from "@/entities/skin-record/model";
import {
  createMealCheckedState,
  createMealSuggestionKeys,
  EMPTY_MEAL_CHECKED_STATE,
  getNewlyCheckedMealSlots,
  type MealCheckedState,
  type MealValues,
} from "./mealSuggestion";
import { SuggestMapByField } from "@/shared/type/saveRecord";

interface UseMealSuggestionCheckParams {
  values: MealValues;
  suggestByField: SuggestMapByField;
  debounceMs?: number;
  /** false면 달성 상태만 계산하고 콜백은 부르지 않는다 */
  enabled?: boolean;
  /** 이번 입력으로 새로 달성된 끼니 목록. 한 번의 디바운스에서 최대 한 번 호출 */
  onAchieved?: (slots: MealSlot[]) => void;
}

/**
 * 식단 입력을 디바운스해 제안 달성 상태를 계산하고, 새로 달성된 순간만 알립니다.
 * 첫 계산(초기값·임시 저장 복원)과 제안 교체 시에는 기준값만 맞추고 알리지 않습니다.
 * 끼니별로 따로 비교하므로 아침이 이미 달성된 상태에서도 저녁 달성을 놓치지 않습니다.
 *
 * @param params - 입력값, 제안, 디바운스 시간, 활성화 여부와 달성 콜백
 * @returns 끼니별 달성 상태. CheckedTip 표시용
 */
export function useMealSuggestionCheck({
  values,
  suggestByField,
  debounceMs = 600,
  enabled = true,
  onAchieved,
}: UseMealSuggestionCheckParams): MealCheckedState {
  const [checkedState, setCheckedState] = useState<MealCheckedState>(
    EMPTY_MEAL_CHECKED_STATE,
  );
  const baselineRef = useRef<{
    checked: MealCheckedState;
    keys: Record<MealSlot, string>;
  } | null>(null);

  // 콜백 identity가 렌더마다 바뀌어도 디바운스 타이머가 리셋되지 않게 ref로 받는다
  const onAchievedRef = useRef(onAchieved);
  useEffect(() => {
    onAchievedRef.current = onAchieved;
  }, [onAchieved]);

  const { breakfast, lunch, dinner, snack } = values;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = {
        checked: createMealCheckedState(
          { breakfast, lunch, dinner, snack },
          suggestByField,
        ),
        keys: createMealSuggestionKeys(suggestByField),
      };
      setCheckedState(next.checked);

      const prev = baselineRef.current;
      baselineRef.current = next;
      if (!prev || !enabled) return;

      const achievedSlots = getNewlyCheckedMealSlots(prev, next);
      if (achievedSlots.length > 0) {
        onAchievedRef.current?.(achievedSlots);
      }
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [breakfast, lunch, dinner, snack, suggestByField, debounceMs, enabled]);

  return checkedState;
}
