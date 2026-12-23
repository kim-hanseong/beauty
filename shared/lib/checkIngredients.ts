import { SuggestionItem } from "../type/saveRecord";

/**
 * routinePm(객체 또는 객체 배열)을 받아
 * target 성분이 매칭되면(인자를 안 주면 그대로) .ingredients를 ","로 split 하여 반환합니다.
 */
export function getSplitIngredients(
  targetSection: SuggestionItem | SuggestionItem[] | undefined | null,
  keyword?: string,
): string[] {
  if (!targetSection) return [];

  // 1. 배열로 들어온 경우 keyword가 있으면 매칭되는 항목만 찾기
  const matchedItem = Array.isArray(targetSection)
    ? keyword
      ? targetSection.find((item) =>
          toIngredientArray(item?.ingredients).includes(keyword.trim()),
        )
      : targetSection[0]
    : targetSection;

  if (!matchedItem) return [];

  const list = toIngredientArray(matchedItem.ingredients);

  // 2. keyword가 주어졌을 때 매칭 안 되면 빈 배열 반환
  if (keyword && keyword.trim()) {
    return list.includes(keyword.trim()) ? list : [];
  }

  return list;
}

function toIngredientArray(raw?: string | string[] | null): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .flatMap((v) => String(v).split(","))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return String(raw)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
