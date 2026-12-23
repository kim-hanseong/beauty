import { useQuery } from "@tanstack/react-query";
import { recommendProducts } from "@/entities/skin-record/api/fetchCosmetics"; // 실제 경로에 맞게 조정
import { queryKeys } from "../lib/querykeys";

export function useRecommendQuery(query: string | string[]) {
  return useQuery({
    queryKey: queryKeys.skin.skinRecommend(query),
    queryFn: () => recommendProducts(query),
    staleTime: 60_000,
  });
}
