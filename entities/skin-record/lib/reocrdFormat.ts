/* ------------------------------------------------------------------ */
/* 순수 함수: 나중에 model/로 옮기기 좋은 후보                           */
/* ------------------------------------------------------------------ */

/**
 * 사진 데이터를 문자열 URL 배열로 정규화한다.
 * 배열이거나 JSON 문자열인 경우를 모두 처리한다.
 *
 * @param photosData - API에서 온 원본 사진 데이터
 * @returns 유효한 사진 URL 배열. 파싱에 실패하면 빈 배열
 */
export function getSafePhotos(photosData: unknown): string[] {
  const toUrlList = (value: unknown): string[] =>
    Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string" && Boolean(v))
      : [];

  if (Array.isArray(photosData)) return toUrlList(photosData);

  if (typeof photosData === "string" && photosData.trim()) {
    try {
      return toUrlList(JSON.parse(photosData));
    } catch (e) {
      console.error("사진 데이터 파싱 실패:", e);
      return [];
    }
  }

  return [];
}

type RoutineItem =
  | string
  | { id?: string | number; title?: string; name?: string };

/**
 * 값을 앞뒤 공백이 제거된 문자열로 변환한다.
 *
 * @param value - 변환할 원본 값
 * @returns 정리된 문자열. 문자열이 아니면 빈 문자열
 */
export function toTrimmedText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * 루틴 데이터를 항목 배열로 정규화한다.
 *
 * @param value - API에서 온 원본 루틴 데이터
 * @returns 루틴 항목 배열. 배열이 아니면 빈 배열
 */
export function toRoutineList(value: unknown): RoutineItem[] {
  return Array.isArray(value) ? (value as RoutineItem[]) : [];
}
