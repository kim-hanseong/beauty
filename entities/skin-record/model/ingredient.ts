/**
 * 성분 데이터를 비교 가능한 성분명 배열로 정규화한다.
 * 쉼표로 이어진 문자열을 쪼개고, 소문자로 통일한다.
 *
 * @param raw - 성분 원본 값 (배열, 쉼표 문자열 등)
 * @returns 소문자로 정리된 성분명 배열
 */
export function toIngredientList(raw: unknown): string[] {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : String(raw).split(",");
  return arr
    .flatMap((v) => String(v).split(","))
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * 두 성분 목록에 겹치는 성분이 하나라도 있는지 확인한다.
 *
 * @param a - 첫 번째 성분 원본 값
 * @param b - 두 번째 성분 원본 값
 * @returns 겹치는 성분이 있으면 true
 */
export function hasCommonIngredient(a: unknown, b: unknown): boolean {
  const listA = toIngredientList(a);
  const setB = new Set(toIngredientList(b));
  return listA.length > 0 && listA.some((ing) => setB.has(ing));
}
