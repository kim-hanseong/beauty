import { useQuery } from "@tanstack/react-query";
import { searchProducts } from "@/entities/skin-record/api/fetchCosmetics"; // 실제 경로에 맞게 조정
import { queryKeys } from "../lib/querykeys";

export function useProductSearchQuery(query: string) {
  const trimmedQuery = query.trim();

  return useQuery({
    queryKey: queryKeys.skin.skinProduct(query),
    queryFn: () => searchProducts(query),
    enabled: trimmedQuery.length > 0,
    staleTime: 60_000,
  });
}
