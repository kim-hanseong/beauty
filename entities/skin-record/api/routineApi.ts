"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";
import { revalidatePath } from "next/cache";
import { SkinProductBase, SkinRecordData } from "../model";

// 1. 조회 (기존 코드)
export async function getSingleRoutine(): Promise<SkinRecordData | null> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return null;
    }

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_ROUTINE)
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("📛 Supabase GetAmRoutine Error:", error.message);
      return null;
    }

    return data ?? null;
  } catch (err: unknown) {
    console.error("📛 GetAmRoutine Unexpected Error:", err);
    return null;
  }
}

// 2. 추가 및 업데이트 (Upsert)

interface SaveRoutineParams {
  routineAm: SkinProductBase[];
  routinePm: SkinProductBase[];
}

export async function saveRoutine({ routineAm, routinePm }: SaveRoutineParams) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { success: false, error: "로그인이 필요합니다." };
    }

    // 1. 해당 유저의 기존 데이터가 이미 있는지 확인
    const { data: existingData } = await supabase
      .from(SUPABASE_KEYS.SKIN_ROUTINE)

      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    let error;

    if (existingData) {
      // 2. 이미 데이터가 있으면 UPDATE
      const res = await supabase
        .from(SUPABASE_KEYS.SKIN_ROUTINE)

        .update({
          routineAm: routineAm,
          routinePm: routinePm,
        })
        .eq("user_id", user.id);
      error = res.error;
    } else {
      // 3. 데이터가 없으면 INSERT
      const res = await supabase.from(SUPABASE_KEYS.SKIN_ROUTINE).insert({
        user_id: user.id,
        routineAm: routineAm,
        routinePm: routinePm,
      });
      error = res.error;
    }

    if (error) {
      console.error("📛 Supabase SaveRoutine Error:", error.message);
      return { success: false, error: error.message };
    }

    revalidatePath("/");
    return { success: true };
  } catch (err: unknown) {
    console.error("📛 SaveRoutine Unexpected Error:", err);
    return { success: false, error: "서버 오류가 발생했습니다." };
  }
}

// 3. 삭제
export async function deleteRoutine() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { success: false, error: "로그인이 필요합니다." };
    }

    const { error } = await supabase
      .from(SUPABASE_KEYS.SKIN_ROUTINE)

      .delete()
      .eq("user_id", user.id); // 로그인한 유저의 데이터만 삭제

    if (error) {
      console.error("📛 Supabase DeleteRoutine Error:", error.message);
      return { success: false, error: error.message };
    }

    revalidatePath("/");

    return { success: true };
  } catch (err: unknown) {
    console.error("📛 DeleteRoutine Unexpected Error:", err);
    return { success: false, error: "서버 오류가 발생했습니다." };
  }
}
