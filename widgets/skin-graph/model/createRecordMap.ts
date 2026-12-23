import { SkinRecordData } from "@/entities/skin-record/model";

/**
 * skinGraph 배열을 날짜(YYYY-MM-DD) 기준의 Map으로 변환하는 함수
 */
export function createSkinRecordMap(skinGraph?: SkinRecordData[]) {
  const map = new Map<string, SkinRecordData>();
  if (!Array.isArray(skinGraph)) return map;

  skinGraph.forEach((item) => {
    const rawDate = item.date;
    if (rawDate) {
      const key = rawDate.split("T")[0];
      map.set(key, item);
    }
  });

  return map;
}
