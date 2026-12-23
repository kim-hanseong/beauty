import { SkinProductBase } from "@/shared/type/washRoutine";

/**
 * 루틴 목록에서 특정 단계를 켜거나 끈 새 목록을 반환한다.
 * 기존 데이터에 문자열 항목이 섞여 있어도 제목 기준으로 비교한다.
 *
 * @param currentList - 현재 선택된 루틴 목록
 * @param stepName - 토글할 루틴 단계 이름
 * @param ingredients - 새로 추가할 때 함께 저장할 성분 목록
 * @param category - 새로 추가할 때 함께 저장할 카테고리 (선택)
 * @returns 토글이 적용된 새 루틴 목록
 */
export function toggleRoutineStep(
  currentList: Array<SkinProductBase | string>,
  stepName: string,
  ingredients: string[],
  category?: string,
): SkinProductBase[] {
  const getTitle = (item: SkinProductBase | string) =>
    typeof item === "string" ? item : item.title;

  const exists = currentList.some((item) => getTitle(item) === stepName);

  if (exists) {
    return currentList.filter(
      (item) => getTitle(item) !== stepName,
    ) as SkinProductBase[];
  }

  return [
    ...currentList,
    {
      title: stepName,
      ingredients,
      ...(category !== undefined ? { category } : {}),
    } as SkinProductBase,
  ] as SkinProductBase[];
}
