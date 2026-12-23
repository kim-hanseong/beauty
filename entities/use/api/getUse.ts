"use server";

import { createClient } from "@/app/lib/supabase/server";
import type { skinRoutineEdit } from "@/entities/skin-record/model";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";

// ✅ check === false 인 상품 목록 전체 조회 (수정 목록용)
export async function getSkin(): Promise<skinRoutineEdit[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.USE_SKIN_RECORD)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("📛 Supabase GetUncheckedProducts Error:", error.message);
      return [];
    }

    return (data ?? []) as skinRoutineEdit[];
  } catch (err: unknown) {
    console.error("📛 GetUncheckedProducts Unexpected Error:", err);
    return [];
  }
}
