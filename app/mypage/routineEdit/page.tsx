import RoutineEditPage from "@/widgets/mypage-routineEditie/ui/routineEditPage";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getSkin } from "@/entities/use/api/getUse";
import { searchProducts } from "@/entities/skin-record/api/fetchCosmetics";
import { extractUniqueTitles } from "@/widgets/mypage-routineEditie/model/uniqueTitle";

export default async function Page() {
  const queryClient = new QueryClient();

  // 1. skin 데이터 prefetch
  const skinData = await queryClient.fetchQuery({
    queryKey: queryKeys.skin.useing(), // useSkin()과 동일한 키로 맞추세요
    queryFn: () => getSkin(),
    staleTime: 60_000,
  });

  // 2. title 목록 추출 후 각 상품 쿼리 병렬 prefetch
  const titles = extractUniqueTitles(skinData);
  await Promise.all(
    titles.map((title) =>
      queryClient.prefetchQuery({
        queryKey: queryKeys.skin.skinProduct(title),
        queryFn: () => searchProducts(title),
        staleTime: 60_000,
      }),
    ),
  );

  for (const title of titles) {
    try {
      const res = await searchProducts(title);
      console.log("SSR searchProducts ok:", title, res?.length);
    } catch (err) {
      console.error("SSR searchProducts FAIL:", title, err);
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <RoutineEditPage />
    </HydrationBoundary>
  );
}
