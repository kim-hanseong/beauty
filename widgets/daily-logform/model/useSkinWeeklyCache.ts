import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import {
  getLatestSkinRecords,
  getSkinWeeklyRecords,
} from "@/entities/skin-record/api/skinRecord";
import { SkinRecordData } from "@/entities/skin-record/model";

// "YYYY-MM-DD" 포맷 맞추는 헬퍼
const formatDateStr = (year: number, month: number, day: number) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export const useSkinWeeklyCache = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const selectedDay = now.getDate();

  const todayStr = formatDateStr(year, month, selectedDay);
  const week = getWeeklyDates(year, month, selectedDay)[0]?.formattedDate ?? "";

  const q = useQuery<SkinRecordData[]>({
    queryKey: queryKeys.skin.prevRecord(),
    queryFn: async () => {
      return await getLatestSkinRecords();
    },
    enabled: Boolean(year && month && selectedDay),
  });

  const filteredRecords = useMemo(() => {
    return (q.data ?? []).filter(
      (item) => Boolean(item.date) && item.date !== todayStr,
    );
  }, [q.data, todayStr]);

  return {
    recentRecord: filteredRecords,
    isLoading: q.isLoading,
    isError: q.isError,
    refetch: q.refetch,
  };
};
