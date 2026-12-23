// app/.../page.tsx (Server Component)
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getSkinSaveRecords } from "@/entities/skin-record/api/saveRecord";
import { AiRecord } from "@/widgets/mypage-aiSaveRecord/ui/skinRecord";

export default async function Page() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const queryClient = new QueryClient();

  try {
    await queryClient.prefetchQuery({
      queryKey: queryKeys.skin.saveRecord(year, month),
      queryFn: () => getSkinSaveRecords(year, month),
      staleTime: 1000 * 60 * 5,
    });
  } catch {
    // 초기 SSR 실패를 error.tsx로 넘기지 않고 클라이언트 isError에서 처리
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AiRecord />
    </HydrationBoundary>
  );
}
