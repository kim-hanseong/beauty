import { hasCommonIngredient } from "@/entities/skin-record/model/ingredient";
import type { SkinProductBase } from "@/entities/skin-record/model";

/**
 * 루틴 제목을 비교 가능한 형태로 정규화한다.
 * 양끝 따옴표와 공백을 제거한다.
 *
 * @param val - 제목 원본 값
 * @returns 정규화된 제목. 문자열이 아니면 빈 문자열
 */
export function normalizeRoutineTitle(val: unknown): string {
  return typeof val === "string" ? val.replace(/^["']|["']$/g, "").trim() : "";
}

/**
 * 루틴 항목에서 제목을 꺼낸다.
 * 문자열 항목과 제품 객체 항목을 모두 처리한다.
 *
 * @param item - 루틴 항목
 * @returns 정규화된 제목
 */
export function getRoutineTitle(item: unknown): string {
  if (typeof item === "string") return normalizeRoutineTitle(item);
  if (typeof item === "object" && item !== null && "title" in item) {
    return normalizeRoutineTitle((item as { title?: unknown }).title);
  }
  return "";
}

/**
 * 체크된 루틴 제목 집합을 만든다.
 *
 * @param checkedSteps - 체크된 루틴 항목 목록
 * @returns 정규화된 제목 Set
 */
export function createCheckedTitleSet(
  checkedSteps: readonly unknown[],
): Set<string> {
  return new Set(checkedSteps.map(getRoutineTitle).filter(Boolean));
}

/**
 * 제안 성분과 겹치는 루틴 단계 중 하나라도 체크됐는지 확인한다.
 *
 * @param steps - 현재 탭의 루틴 단계 목록
 * @param checkedTitleSet - 체크된 제목 집합
 * @param suggestionIngredients - AI 제안의 성분 원본 값
 * @returns 제안 대상이 체크됐으면 true
 */
export function hasCheckedSuggestionTarget(
  steps: readonly SkinProductBase[],
  checkedTitleSet: Set<string>,
  suggestionIngredients: unknown,
): boolean {
  return steps.some((step) => {
    const title = normalizeRoutineTitle(step.title);
    return (
      Boolean(title) &&
      checkedTitleSet.has(title) &&
      hasCommonIngredient(step.ingredients, suggestionIngredients)
    );
  });
}

/**
 * 현재 단계 목록 기준으로 완료 개수를 센다.
 * 삭제된 루틴이 체크 목록에 남아 있어도 개수에 포함하지 않는다.
 *
 * @param steps - 현재 탭의 루틴 단계 목록
 * @param checkedTitleSet - 체크된 제목 집합
 * @returns 완료된 단계 수
 */
export function countCompletedSteps(
  steps: readonly SkinProductBase[],
  checkedTitleSet: Set<string>,
): number {
  return steps.filter((step) =>
    checkedTitleSet.has(normalizeRoutineTitle(step.title)),
  ).length;
}
