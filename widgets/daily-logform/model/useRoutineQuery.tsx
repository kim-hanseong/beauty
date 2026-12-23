import { useQuery } from "@tanstack/react-query";
import { getSingleRoutine } from "@/entities/skin-record/api/routineApi"; // 실제 경로에 맞게 조정
import { queryKeys } from "@/shared/lib/querykeys"; // 프로젝트 경로에 맞게 조정

export function useRoutineQuery() {
  return useQuery({
    queryKey: queryKeys.skin.routine(),
    queryFn: async () => {
      const postData = await getSingleRoutine();
      return postData ?? null;
    },
    staleTime: 5 * 60_000,
  });
}
