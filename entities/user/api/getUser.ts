"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";
import { SkinProfile } from "@/shared/type/user";

export async function getUser(): Promise<SkinProfile | null> {
  const supabase = await createClient();

  let user;
  try {
    const {
      data: { user: authUser },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !authUser) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return null;
    }
    user = authUser;
  } catch (err: unknown) {
    console.error("📛 Auth getUser Unexpected Error:", err);
    return null;
  }

  const { data, error } = await supabase
    .from(SUPABASE_KEYS.USER_PROFILE)
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("📛 Supabase GetUser Error:", error.message);
    throw new Error("프로필 정보를 불러오지 못했어요.");
  }

  return data ?? null;
}
