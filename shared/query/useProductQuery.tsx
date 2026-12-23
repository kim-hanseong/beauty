import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Products } from "@/entities/skin-record/api/fetchCosmetics";

export function useProducthQuery(query: string[]) {
  return useQuery({
    queryKey: ["gd", query],
    queryFn: () => Products(query),
    enabled: query.length > 0,
    staleTime: 60_000,
  });
}
