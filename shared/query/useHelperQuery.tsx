import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys"; // 실제 경로에 맞게 조정[cite: 2]
import { getRecentSkinSaveRecords } from "@/entities/skin-record/api/saveRecord";
import { SavedSkinRecord } from "../type/saveRecord";

export function useSavedSkinRecordsQuery() {
  return useQuery<SavedSkinRecord[]>({
    queryKey: queryKeys.skin.recentRecord(),
    queryFn: () => getRecentSkinSaveRecords() as Promise<SavedSkinRecord[]>,
    staleTime: 1000 * 60 * 5,
  });
}
