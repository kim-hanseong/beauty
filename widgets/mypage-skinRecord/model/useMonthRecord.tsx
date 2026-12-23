"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSkinMonthRecordsByLatest } from "@/entities/skin-record/api/skinRecord";
import { queryKeys } from "@/shared/lib/querykeys";

export function useSkinMonthSizeRecords(year: number, month: number) {
  const query = useQuery({
    queryKey: [...queryKeys.user.mypageskinRecord(year, month)],
    queryFn: () => getSkinMonthRecordsByLatest(year, month),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    placeholderData: (prev) => prev,
  });

  const records = query.data ?? [];

  return useMemo(
    () => ({
      records,
      isLoading: query.isLoading,
      isFetching: query.isFetching,
      isError: query.isError,
      refetch: query.refetch,
    }),
    [records, query.isLoading, query.isFetching, query.isError, query.refetch],
  );
}
