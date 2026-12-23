import { useQuery } from "@tanstack/react-query";
import { getSkinWeeklyRecords } from "@/entities/skin-record/api/skinRecord"; // 경로에 맞게 수정해주세요
import { queryKeys } from "@/shared/lib/querykeys";
import { SkinRecordData } from "@/entities/skin-record/model";

interface UseSkinWeeklyParams {
  year: number;
  month: number;
  selectedDay: number;
  week: string;
}

export const useSkinWeekly = ({
  year,
  month,
  selectedDay,
  week,
}: UseSkinWeeklyParams) => {
  const q = useQuery<SkinRecordData[]>({
    // 질문해주신 코드의 queryKeys 구조 또는 배열 형태 중 프로젝트에 맞는 방식을 사용하세요
    queryKey: queryKeys.skin.weekly(year, month, week),
    queryFn: async () => {
      return await getSkinWeeklyRecords(year, month, selectedDay);
    },
    enabled: Boolean(year && month && selectedDay),
  });
  return {
    skinGraph: q.data,
    isLoading: q.isLoading,
    isError: q.isError,
    refetch: q.refetch,
  };
};
