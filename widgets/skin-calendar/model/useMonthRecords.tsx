import { useEffect, useMemo } from "react";
import {
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { getSkinMonthRecords } from "@/entities/skin-record/api/skinRecord";
import { queryKeys } from "@/shared/lib/querykeys";
import { toRecordMap } from "./toRecord";

/**
 * 특정 연·월의 피부 기록을 조회하고, 날짜별 Map 형태로 반환합니다.
 *
 * 월을 이동할 때 이전 달 데이터를 잠시 유지해 화면 깜빡임을 줄이고,
 * 이전 2개월 데이터를 백그라운드에서 미리 불러와 캐시에 저장합니다.
 * 덕분에 이전 달로 이동할 때 대부분 즉시 표시됩니다.
 *
 * @param year 조회할 연도 (예: 2026)
 * @param month 조회할 월 (1 ~ 12)
 * @returns 월별 기록 조회 상태와 날짜별 기록 Map
 * @returns recordMap 날짜 문자열(YYYY-MM-DD)을 키로 하는 기록 Map
 * @returns isLoading 최초 로딩 중이거나, 월 이동 후 새 데이터를 기다리는 중인지 여부
 * @returns isFetching 백그라운드 재조회를 포함한 전체 조회 진행 여부
 * @returns isError 조회 실패 여부
 * @returns refetch 현재 연·월 데이터를 다시 조회하는 함수
 */
export function useMonthRecords(year: number, month: number) {
  const queryClient = useQueryClient();

  // 1. 현재 달 데이터 쿼리
  const q = useQuery({
    queryKey: queryKeys.skin.monthly(year, month),
    queryFn: () => getSkinMonthRecords(year, month),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5분 동안은 신선한 데이터로 유지
  });

  // 2. 현재 달이 바뀔 때마다 -1개월, -2개월 데이터를
  //    백그라운드에서 미리 캐시에 적재
  useEffect(() => {
    let targetYear = year;
    let targetMonth = month;

    for (let i = 0; i < 2; i++) {
      targetMonth -= 1;
      if (targetMonth < 1) {
        targetMonth = 12;
        targetYear -= 1;
      }

      // 캐시에 데이터가 없을 때만 조용히 미리 불러와서 캐시에 저장
      queryClient.prefetchQuery({
        queryKey: queryKeys.skin.monthly(targetYear, targetMonth),
        queryFn: () => getSkinMonthRecords(targetYear, targetMonth),
        staleTime: 1000 * 60 * 5,
      });
    }
  }, [year, month, queryClient]);

  // 3. 조회한 기록 배열을 날짜별 Map으로 변환
  const recordMap = useMemo(
    () => toRecordMap(q.data, year, month),
    [q.data, year, month],
  );

  return {
    recordMap,
    isLoading: q.isLoading || q.isPlaceholderData,
    isFetching: q.isFetching,
    isError: q.isError,
    refetch: q.refetch,
  };
}
