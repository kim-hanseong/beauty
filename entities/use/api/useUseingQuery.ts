import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getSkin } from "./getUse";

export function useSkin() {
  return useQuery({
    queryKey: queryKeys.skin.useing(),
    queryFn: async () => {
      const postData = await getSkin();
      return postData ?? null;
    },
    retry: false, // 테스트 중 재시도 대기 없이 바로 isError를 확인하고 싶을 때 유용
    staleTime: 5 * 60_000,
  });
}
