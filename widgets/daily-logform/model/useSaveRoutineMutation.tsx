import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { saveRoutine } from "@/entities/skin-record/api/routineApi"; // 실제 saveRoutine 경로에 맞게 수정
import { queryKeys } from "@/shared/lib/querykeys";
import { SkinProductBase } from "@/shared/type/washRoutine";

interface SaveRoutinePayload {
  routineAm: SkinProductBase[];
  routinePm: SkinProductBase[];
}
interface UseSaveRoutineMutationParams {
  onClose?: () => void;
}

export function useSaveRoutineMutation({
  onClose,
}: UseSaveRoutineMutationParams = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ routineAm, routinePm }: SaveRoutinePayload) => {
      const result = await saveRoutine({
        routineAm,
        routinePm,
      });

      if (!result.success) {
        throw new Error(result.error || "저장에 실패했습니다.");
      }

      return result;
    },
    onSuccess: () => {
      toast.success("루틴정리를 완료했습니다! ✨");
      queryClient.invalidateQueries({ queryKey: ["wash-routine"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.skin.routine() });
      onClose?.();
    },
    onError: (err: unknown) => {
      toast.error("저장에 실패했습니다. 다시 시도해 주세요.");
      console.error("저장 실패 에러:", err);
    },
  });
}
