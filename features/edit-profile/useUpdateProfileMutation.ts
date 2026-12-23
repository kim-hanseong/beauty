import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { SkinProfile } from "@/shared/type/user";
import { toast } from "sonner";
import { addSkinProfile } from "@/entities/user/api/addUser";

/**
 * 사용자 피부 프로필을 생성/저장하는 TanStack Query mutation 훅이다.
 *
 * 서버 액션(`addSkinProfile`)을 호출하며, 실패 응답 시 예외를 던져 `onError`와 `isError`를
 * 활성화한다. 성공 시 캐시 동기화 및 쿼리 무효화, 토스트 알림을 처리한다.
 *
 * @param payload - 저장할 사용자 프로필 데이터 (`SkinProfile`)
 * @returns TanStack Query `useMutation` 결과 객체 (`mutate`, `mutateAsync`, `isPending`, `isError`, `data` 등)
 */
export function useAddUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SkinProfile) => {
      const result = await addSkinProfile(payload);
      // ✅ 실패 응답이면 명시적으로 에러를 던져야 onError / isError가 동작합니다.
      if (!result.success) {
        throw new Error(result.error || "프로필 저장에 실패했습니다.");
      }
      return result.data;
    },
    onSuccess: (savedProfile) => {
      if (savedProfile) {
        queryClient.setQueryData(queryKeys.skin.user(), savedProfile);
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.skin.user(),
      });
      toast.success("저장되었습니다. ✨");
    },
    onError: (err) => {
      toast.error("❌ 프로필 추가 실패:");
    },
  });
}
