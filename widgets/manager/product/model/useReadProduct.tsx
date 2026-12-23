import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getUncheckedProducts } from "@/entities/skin-record/api/editProduct";

export function useReadProduct() {
  return useQuery({
    queryKey: ["products", "unchecked"],
    queryFn: async () => {
      // 에러 테스트용 (실제 동작 시 아래 주석으로 교체)
      // throw new Error("유저 정보를 불러오는데 실패했습니다.");

      const postData = await getUncheckedProducts();
      return postData ?? null;
    },
    retry: false, // 테스트 중 재시도 대기 없이 바로 isError를 확인하고 싶을 때 유용
    staleTime: 5 * 60_000,
  });
}
