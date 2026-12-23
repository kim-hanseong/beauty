export const cleanUpArray = (arr: string[]): string[] => {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) =>
      String(item)
        .replace(/\\/g, "") // 백슬래시 제거
        .replace(/^["']+|["']+$/g, "") // 양 끝의 쌍따옴표/홑따옴표 제거
        .trim(),
    )
    .filter(Boolean); // 빈 값 제거
};
