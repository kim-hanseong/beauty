"use server";

import { createClient } from "@/app/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { SkinRecordData } from "../model";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";

// 1. 조회 (기존 코드)
export async function getSkinRoutine(
  date: string,
): Promise<SkinRecordData | null> {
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
      .from(SUPABASE_KEYS.SKIN_RECORD)
      .select("*")
      .eq("user_id", user.id)
      .eq("date", date) // 👈 선택한 날짜 필터링 추가
      .maybeSingle(); // 하루에 1개 기록이므로 단건 조회

    if (error) {
      console.error("📛 Supabase GetSkinRecord Error:", error.message);
      return null;
    }

    return data ? (data as SkinRecordData) : null;
  } catch (err: unknown) {
    console.error("📛 GetSkinRecord Unexpected Error:", err);
    return null;
  }
}

// sleep , stressScore , routineAm , routinePm , photos , note , breakfast , lunch , dinnser , snack , condition

export async function saveSkinRecord(recordData: SkinRecordData) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { success: false, error: "로그인이 필요합니다." };
    }

    if (!recordData.date) {
      return { success: false, error: "저장할 날짜 정보가 없습니다." };
    }

    // 🔍 [낙관적 락 핵심] DB의 현재 상태와 클라이언트가 가진 버전(updated_at) 비교
    if (recordData.created_at) {
      const { data: existingRecord } = await supabase
        .from(SUPABASE_KEYS.SKIN_RECORD)
        .select("created_at")
        .eq("user_id", user.id)
        .eq("date", recordData.date)
        .maybeSingle();

      // DB에 데이터가 존재하고, DB의 updated_at이 클라이언트가 알던 것과 다르다면?
      if (existingRecord && existingRecord.created_at) {
        const dbTime = new Date(existingRecord.created_at).getTime();
        const clientTime = new Date(recordData.created_at).getTime();

        // 시간이 다르면 다른 곳에서 먼저 수정한 것임
        if (dbTime > clientTime) {
          return {
            success: false,
            error: "CONFLICT",
            message:
              "⚠️ 다른 기기나 창에서 이 날짜의 기록을 이미 수정했습니다. 최신 데이터를 불러온 후 다시 시도해 주세요.",
          };
        }
      }
    }

    // clientUpdatedAt은 DB 컬럼에 없으므로 분리하고 나머지 데이터만 upsert
    const { created_at, ...payloadToSave } = recordData;

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD)
      .upsert(
        {
          user_id: user.id,
          ...payloadToSave,
        },
        {
          onConflict: "user_id, date",
        },
      );

    if (error) {
      console.error("📛 Supabase SaveSkinRecord Error:", error.message);
      return { success: false, error: error.message };
    }

    revalidatePath("/");
    return { success: true, data };
  } catch (err: unknown) {
    console.error("📛 SaveSkinRecord Unexpected Error:", err);
    return { success: false, error: "서버 오류가 발생했습니다." };
  }
}
export async function getSkinWeeklyRecords(
  year: number,
  month: number,
  day: number,
) {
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

    const weekDays = getWeeklyDates(year, month, day);
    const startDate = weekDays[0].formattedDate;
    const endDate = weekDays[6].formattedDate;

    // 1. 기본 주간 범위 데이터 조회
    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD)
      .select("*")
      .eq("user_id", user.id)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: true });

    if (error) {
      console.error("📛 Supabase GetWeeklyRecords Error:", error.message);
      return [];
    }

    const weeklyData = data ?? [];

    // 2. 주간 데이터가 없으면 전체 기준 최신 3개 조회
    if (weeklyData.length === 0) {
      const { data: latestData, error: latestError } = await supabase
        .from(SUPABASE_KEYS.SKIN_RECORD)
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(3);

      if (latestError) {
        console.error(
          "📛 Supabase GetLatestSkinRecords Error:",
          latestError.message,
        );
        return [];
      }

      return latestData ?? [];
    }

    return weeklyData;
  } catch (err: unknown) {
    console.error("📛 GetWeeklyRecords Unexpected Error:", err);
    return [];
  }
}
export async function getSkinMonthRecords(year: number, month: number) {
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

    // 1. 💡 해당 월의 시작일과 마지막일(말일) 문자열 생성
    const monthStr = String(month).padStart(2, "0");
    const startDate = `${year}-${monthStr}-01`; // 예: "2026-11-01"

    // 해당 월의 총 일수 자동 계산 (예: 11월은 30일, 12월은 31일)
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${monthStr}-${String(lastDay).padStart(2, "0")}`; // 예: "2026-11-30"

    // 2. Supabase에서 해당 월 전체 기간의 데이터 조회
    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD)
      .select("date, condition")
      .eq("user_id", user.id)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: true });

    if (error) {
      console.error("📛 Supabase GetSkinMonthRecords Error:", error.message);
      return [];
    }

    return data ?? [];
  } catch (err: unknown) {
    console.error("📛 GetSkinMonthRecords Unexpected Error:", err);
    return [];
  }
}

export async function getLatestSkinRecords() {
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
      .from(SUPABASE_KEYS.SKIN_RECORD)
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("📛 Supabase GetLatestSkinRecords Error:", error.message);
      return [];
    }

    return data ?? [];
  } catch (err: unknown) {
    console.error("📛 GetLatestSkinRecords Unexpected Error:", err);
    return [];
  }
}
export async function getSkinMonthRecordsByLatest(year: number, month: number) {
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

    const monthStr = String(month).padStart(2, "0");
    const startDate = `${year}-${monthStr}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const lastDayStr = String(lastDay).padStart(2, "0");
    const endDate = `${year}-${monthStr}-${lastDayStr}`;

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SKIN_RECORD)
      .select("*")
      .eq("user_id", user.id)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error(
        "📛 Supabase GetSkinMonthRecordsByLatest Error:",
        error.message,
      );
      return [];
    }

    return data ?? [];
  } catch (err: unknown) {
    console.error("📛 GetSkinMonthRecordsByLatest Unexpected Error:", err);
    return [];
  }
}
