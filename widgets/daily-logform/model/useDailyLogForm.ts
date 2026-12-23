// src/features/skin-record/model/useSaveSkinRecord.ts (또는 적절한 위치)
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/app/lib/supabase/client";
import { saveSkinRecord } from "@/entities/skin-record/api/skinRecord";
import { SkinRecordData } from "@/entities/skin-record/model";
import { dataURLtoBlob } from "@/shared/lib/URLtoBolb";
import { cleanUpArray } from "@/shared/lib/cleanUpArray";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";

export function useSaveSkinRecord({
  todayFormatted,
}: {
  todayFormatted: string;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: SkinRecordData) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("로그인이 필요합니다.");

      const processedPhotos = await Promise.all(
        (formData.photos || []).map(async (photo) => {
          if (!photo.startsWith("data:")) return photo;

          const blob = dataURLtoBlob(photo);
          const fileName = `skin_${Date.now()}_${Math.random().toString(36).substring(2, 9)}.jpg`;
          const filePath = `${user.id}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from(SUPABASE_KEYS.SKIN_IMAGES_BUCKET)
            .upload(filePath, blob, {
              contentType: "image/jpeg",
              upsert: false,
            });

          if (uploadError) {
            throw new Error(`이미지 업로드 실패: ${uploadError.message}`);
          }

          const { data: publicUrlData } = supabase.storage
            .from(SUPABASE_KEYS.SKIN_IMAGES_BUCKET)
            .getPublicUrl(filePath);
          return publicUrlData.publicUrl;
        }),
      );

      // 2. 최종 페이로드 구성
      const payload = {
        sleepHours: formData.sleepHours ? Number(formData.sleepHours) : 0,
        stressScore: formData.stressScore ?? 0,
        routineAm: formData.routineAm ? formData.routineAm : [],
        routinePm: formData.routinePm ? formData.routinePm : [],
        breakfast: formData.breakfast,
        lunch: formData.lunch,
        dinner: formData.dinner,
        snack: formData.snack,
        photos: processedPhotos,
        note: formData.note ? cleanUpArray(formData.note) : [],
        condition: formData.condition ?? 0,
        noteinfo: formData.noteinfo,
        date: todayFormatted,
      };
      console.log("로그 ", payload);

      const result = await saveSkinRecord(payload);

      if (!result.success) {
        throw new Error(result.error || "저장에 실패했습니다.");
      }

      return result;
    },
    onSuccess: () => {
      toast.success("오늘의 피부 기록이 저장되었습니다! ✨");
      queryClient.invalidateQueries({ queryKey: ["skin-record"] });
    },
    onError: (err: unknown) => {
      toast.error("저장에 실패했습니다. 다시 시도해 주세요.");
      console.error("저장 실패 상세 에러:", err);
    },
  });
}
