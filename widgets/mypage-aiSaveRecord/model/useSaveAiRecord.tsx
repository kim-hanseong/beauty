import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys"; // 실제 경로에 맞게 조정[cite: 2]
import { getSkinSaveRecords } from "@/entities/skin-record/api/saveRecord";
import { SavedSkinRecord } from "@/shared/type/saveRecord";

export function useMonthSavedSkinRecordsQuery(year: number, month: number) {
  return useQuery<SavedSkinRecord[]>({
    queryKey: queryKeys.skin.saveRecord(year, month),
    queryFn: () =>
      getSkinSaveRecords(year, month) as Promise<SavedSkinRecord[]>,
    staleTime: 1000 * 60 * 5,
    placeholderData: (prev) => prev,
  });
}
