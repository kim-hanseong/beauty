import { useEffect, useRef } from "react";

interface UseSuggestionCheckTriggerParams {
  /** 현재 구분 키. 탭이 바뀌면 기준값만 다시 잡는다 */
  scopeKey: string;
  /** 제안 대상이 체크된 상태인지 */
  isChecked: boolean;
  /** 데이터 로딩이 끝나 판정을 믿을 수 있는지 */
  isReady: boolean;
  suggestionId?: string | number | null;
  onAchieved?: (id: string) => void;
}

/**
 * 제안 체크가 false에서 true로 바뀌는 순간에만 콜백을 호출한다.
 * 첫 렌더링, 로딩 완료 직후, 탭 전환 시에는 기준값만 맞추고 호출하지 않는다.
 *
 * @param params - 구분 키, 체크 상태, 준비 여부, 제안 id와 콜백
 */
export function useSuggestionCheckTrigger({
  scopeKey,
  isChecked,
  isReady,
  suggestionId,
  onAchieved,
}: UseSuggestionCheckTriggerParams): void {
  const baselineRef = useRef<{ scopeKey: string; isChecked: boolean } | null>(
    null,
  );

  useEffect(() => {
    if (!isReady) return;

    const baseline = baselineRef.current;

    // 처음 준비됐거나 탭이 바뀌면 기준값만 잡는다
    if (baseline === null || baseline.scopeKey !== scopeKey) {
      baselineRef.current = { scopeKey, isChecked };
      return;
    }

    const wasChecked = baseline.isChecked;
    baselineRef.current = { scopeKey, isChecked };

    if (!wasChecked && isChecked && suggestionId != null) {
      onAchieved?.(String(suggestionId));
    }
  }, [scopeKey, isChecked, isReady, suggestionId, onAchieved]);
}
