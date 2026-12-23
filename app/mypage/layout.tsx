// app/mypage/layout.tsx
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

import { queryKeys } from "@/shared/lib/querykeys";
import { getUser } from "@/entities/user/api/getUser";
import MyPageLayout from "./mypageLayout";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: queryKeys.skin.user(),
    queryFn: async () => (await getUser()) ?? null,
    staleTime: 5 * 60_000,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MyPageLayout>{children}</MyPageLayout>
    </HydrationBoundary>
  );
}
