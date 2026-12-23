// entities/skin-record/model/useSkinProducts.ts
"use client";

import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { searchProducts } from "@/entities/skin-record/api/fetchCosmetics";
import { queryKeys } from "@/shared/lib/querykeys";
import { useSkin } from "@/entities/use/api/useUseingQuery";
import { extractUniqueTitles, RoutineItem } from "./uniqueTitle";

export interface SkinRecord {
  routineAm?: RoutineItem | RoutineItem[] | null;
  routinePm?: RoutineItem | RoutineItem[] | null;
  [key: string]: unknown;
}

export function useSkinWithProducts() {
  const {
    data: skinData,
    isLoading: skinLoading,
    isError: skinError,
  } = useSkin();

  const titles = useMemo(() => extractUniqueTitles(skinData), [skinData]);

  const productQueries = useQueries({
    queries: titles.map((title) => ({
      queryKey: queryKeys.skin.skinProduct(title),
      queryFn: () => searchProducts(title),
      enabled: title.trim().length > 0,
      staleTime: 60_000,
    })),
  });

  const mergedProducts = useMemo(() => {
    const map = new Map<string, unknown>();

    titles.forEach((title, idx) => {
      const res = productQueries[idx]?.data;
      if (!res) return;

      // searchProducts가 배열을 반환하는 경우 title 우선 매칭, 아니면 그대로 저장
      if (Array.isArray(res)) {
        const exact =
          res.find((p) => p?.title?.trim() === title) ?? res[0] ?? null;
        map.set(title, exact);
      } else {
        map.set(title, res);
      }
    });

    return map;
  }, [titles, productQueries]);

  const isProductsLoading = productQueries.some((q) => q.isLoading);
  const isProductsError = productQueries.some((q) => q.isError);

  return {
    skinData,
    titles,
    productMap: mergedProducts,
    isLoading: skinLoading || isProductsLoading,
    isError: skinError || isProductsError,
  };
}
