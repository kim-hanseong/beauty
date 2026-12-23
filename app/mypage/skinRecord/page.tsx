import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getSkin } from "@/entities/use/api/getUse";
import { searchProducts } from "@/entities/skin-record/api/fetchCosmetics";
import { extractUniqueTitles } from "@/widgets/mypage-routineEditie/model/uniqueTitle";
import { ArchiveRecordsTab } from "@/widgets/mypage-skinRecord/ui/skinRecordPage";

export default async function Page() {
  const queryClient = new QueryClient();

  // 1. skin 데이터 prefetch
  const skinData = await queryClient.fetchQuery({
    queryKey: queryKeys.skin.useing(), // useSkin()과 동일한 키로 맞추세요
    queryFn: () => getSkin(),
    staleTime: 60_000,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ArchiveRecordsTab />;
    </HydrationBoundary>
  );
}
