"use client";

import { addUseSkin } from "@/entities/skin-record/api/fetchUseSkin";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "../lib/querykeys";
import { SkinProductBase } from "../type/washRoutine";

interface AddUseSkinVariables {
  routineAm: SkinProductBase[];
  routinePm: SkinProductBase[];
}

export function useAddUseSkin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ routineAm, routinePm }: AddUseSkinVariables) => {
      return await addUseSkin(routineAm, routinePm);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.skin.skinCare() });
    },
    onError: (err: unknown) => {
      console.error("스킨 사용 기록 업데이트 실패:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "스킨 사용 기록 반영 중 오류가 발생했습니다.",
      );
    },
  });
}
