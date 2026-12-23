"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";
import { SkinProfile } from "@/shared/type/user";
import { revalidatePath } from "next/cache";

export async function addSkinProfile(input: SkinProfile) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return { success: false, error: "로그인이 필요합니다." };
    }

    // 1. 이미 해당 유저의 프로필이 있는지 확인
    const { data: existingProfile, error: selectError } = await supabase
      .from(SUPABASE_KEYS.USER_PROFILE)
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (selectError) {
      console.error("📛 Supabase CheckProfile Error:", selectError.message);
      return { success: false, error: selectError.message };
    }

    // 2. 있으면 update, 없으면 insert
    const query = existingProfile
      ? supabase
          .from(SUPABASE_KEYS.USER_PROFILE)
          .update({ ...input })
          .eq("user_id", user.id)
      : supabase.from(SUPABASE_KEYS.USER_PROFILE).insert({
          user_id: user.id,
          ...input,
        });

    const { data, error } = await query.select().single();

    if (error) {
      console.error("📛 Supabase AddSkinRoutine Error:", error.message);
      return { success: false, error: error.message };
    }

    revalidatePath("/");

    return { success: true, data };
  } catch (err: unknown) {
    console.error("📛 AddSkinRoutine Unexpected Error:", err);
    return { success: false, error: "서버 오류가 발생했습니다." };
  }
}
