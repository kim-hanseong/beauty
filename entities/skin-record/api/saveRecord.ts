"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";
import { SkinRecordData } from "../model";

function parseDateArray(rawDate: unknown): string[] {
  if (Array.isArray(rawDate)) {
    return rawDate.filter((d): d is string => typeof d === "string");
  }
  if (typeof rawDate === "string") {
    try {
      const parsed = JSON.parse(rawDate);
      if (Array.isArray(parsed)) {
        return parsed.filter((d): d is string => typeof d === "string");
      }
    } catch {
      return rawDate
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}
export async function getSkinSaveRecords(year: number, month: number) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return [];
    }

    const formattedMonth = String(month).padStart(2, "0");
    const targetYearMonth = `${year}-${formattedMonth}`; // 예: "2026-11"

    // DB 쿼리 단계에서 datee가 "2026-11"로 시작하는 데이터만 조회
    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD_SAVE)
      .select("*")
      .eq("user_id", user.id)
      .like("datee", `${targetYearMonth}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("📛 Supabase GetSkinSaveRecords Error:", error.message);
      return [];
    }

    return data ?? [];
  } catch (err: unknown) {
    console.error("📛 GetSkinSaveRecords Unexpected Error:", err);
    return [];
  }
}
export async function getRecentSkinSaveRecords() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return [];
    }

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD_SAVE)
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("📛 Supabase GetSkinSaveRecords Error:", error.message);
      return [];
    }

    return data ? [data] : [];
  } catch (err: unknown) {
    console.error("📛 GetSkinSaveRecords Unexpected Error:", err);
    return [];
  }
}
export async function addSkinSaveRecord(recordData: Partial<SkinRecordData>) {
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

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD_SAVE)
      .insert({
        user_id: user.id,
        ...recordData,
      })
      .select()
      .single();

    if (error) {
      console.error("📛 Supabase AddSkinSaveRecord Error:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err: unknown) {
    console.error("📛 AddSkinSaveRecord Unexpected Error:", err);
    return { success: false, error: "서버 오류가 발생했습니다." };
  }
}
