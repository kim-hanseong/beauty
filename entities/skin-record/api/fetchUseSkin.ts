"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";
import { SkinProductBase, WashRoutineRow } from "@/shared/type/washRoutine";

export interface SkinUsageStat {
  title: string;
  streakCount: number;
  totalCount: number;
}

export interface UseSkinRecordResult {
  routineAm: SkinUsageStat[];
  routinePm: SkinUsageStat[];
}
function normalizeIngredients(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item ?? "").trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// export async function addUseSkin(
//   routineAm: SkinProductBase[] = [],
//   routinePm: SkinProductBase[] = [],
//   date: string = "",
// ): Promise<UseSkinRecordResult> {
//   try {
//     const supabase = await createClient();

//     const {
//       data: { user },
//       error: userError,
//     } = await supabase.auth.getUser();

//     if (userError || !user) {
//       console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
//       return { routineAm: [], routinePm: [] };
//     }

//     const targetDate = (date || getTodayDateString()).trim();

//     // 기존 사용자 row 조회 (user_id 기준 1건)
//     const { data: existingRow, error: fetchError } = await supabase
//       .from(SUPABASE_KEYS.USE_SKIN_RECORD)
//       .select("*")
//       .eq("user_id", user.id)
//       .maybeSingle();

//     if (fetchError) {
//       console.error("📛 Supabase Fetch UseSkin Error:", fetchError.message);
//       return { routineAm: [], routinePm: [] };
//     }

//     const savedDate = String(existingRow?.date ?? "").trim();
//     const isSameDate = Boolean(savedDate && savedDate === targetDate);

//     // 같은 date면 기존 값 유지, 다른 date면 인수로 받은 항목의 속성(title, category, ingredients 등) 그대로 반영
//     const nextRoutineAm = isSameDate
//       ? Array.isArray(existingRow?.routineAm)
//         ? existingRow.routineAm
//         : []
//       : updateRoutineStats(existingRow?.routineAm, routineAm);

//     const nextRoutinePm = isSameDate
//       ? Array.isArray(existingRow?.routinePm)
//         ? existingRow.routinePm
//         : []
//       : updateRoutineStats(existingRow?.routinePm, routinePm);

//     const payload: Record<string, unknown> = {
//       ...(existingRow?.id ? { id: existingRow.id } : {}),
//       user_id: user.id,
//       routineAm: nextRoutineAm,
//       routinePm: nextRoutinePm,
//       date: savedDate || targetDate,
//     };

//     const { error: upsertError } = await supabase
//       .from(SUPABASE_KEYS.USE_SKIN_RECORD)
//       .upsert(payload, {
//         onConflict: "user_id",
//       });

//     if (upsertError) {
//       console.error("📛 Supabase Upsert UseSkin Error:", upsertError.message);
//       return { routineAm: [], routinePm: [] };
//     }

//     return {
//       routineAm: nextRoutineAm,
//       routinePm: nextRoutinePm,
//     };
//   } catch (err: unknown) {
//     console.error("📛 Add UseSkin Unexpected Error:", err);
//     return { routineAm: [], routinePm: [] };
//   }
// }
function getCurrentDateString(): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date()); // 예: "2026-12-07"
}

function getYesterdayDateString(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) - 1));
  return dt.toISOString().slice(0, 10);
}

interface RoutineStatItem {
  title: string;
  category?: string;
  ingredients?: string[];
  streakCount: number;
  totalCount: number;
}

function updateRoutineStats(
  prevList: unknown,
  incomingItems: SkinProductBase[] = [],
  options: { isConsecutive: boolean; isSameDay: boolean },
): RoutineStatItem[] {
  const { isConsecutive, isSameDay } = options;

  const incomingMap = new Map<string, SkinProductBase>();
  for (const item of Array.isArray(incomingItems) ? incomingItems : []) {
    const title = String(item?.title ?? "").trim();
    if (!title) continue;
    incomingMap.set(title, item);
  }

  const prevMap = new Map<string, RoutineStatItem>();
  if (Array.isArray(prevList)) {
    for (const raw of prevList) {
      if (!raw || typeof raw !== "object") continue;
      const record = raw as Record<string, unknown>;
      const title = String(record.title ?? "").trim();
      if (!title) continue;

      prevMap.set(title, {
        title,
        category:
          typeof record.category === "string" ? record.category : undefined,
        ingredients: Array.isArray(record.ingredients)
          ? record.ingredients.filter((v): v is string => typeof v === "string")
          : undefined,
        streakCount: Number(record.streakCount ?? record.streak_count ?? 0),
        totalCount: Number(record.totalCount ?? record.total_count ?? 0),
      });
    }
  }

  const nextList: RoutineStatItem[] = [];

  // 1. 기존 항목 처리
  for (const prev of prevMap.values()) {
    const usedNow = incomingMap.has(prev.title);
    const incoming = incomingMap.get(prev.title);

    if (usedNow) {
      const nextStreak = isSameDay
        ? Math.max(prev.streakCount, 1)
        : isConsecutive
          ? prev.streakCount + 1
          : 1;

      nextList.push({
        ...prev,
        ...(incoming?.category ? { category: incoming.category } : {}),
        ...(incoming?.ingredients ? { ingredients: incoming.ingredients } : {}),
        streakCount: nextStreak,
        totalCount: prev.totalCount + 1,
      });
    } else {
      // 이번에 사용하지 않은 기존 항목은 연속 끊김 -> 0으로 초기화, 누적은 유지
      nextList.push({
        ...prev,
        streakCount: 0,
        totalCount: prev.totalCount,
      });
    }
  }

  // 2. 새로 추가된 항목 처리
  for (const [title, incoming] of incomingMap.entries()) {
    if (!prevMap.has(title)) {
      nextList.push({
        title,
        ...(incoming.category ? { category: incoming.category } : {}),
        ...(incoming.ingredients ? { ingredients: incoming.ingredients } : {}),
        streakCount: 1,
        totalCount: 1,
      });
    }
  }

  return nextList;
}

interface TotalStat {
  totalCount: number;
  streakCount: number;
}

function buildNextTotal(
  prevTotalRaw: unknown,
  options: { isConsecutive: boolean; isSameDay: boolean },
): TotalStat[] {
  const { isConsecutive, isSameDay } = options;

  const first =
    Array.isArray(prevTotalRaw) &&
    prevTotalRaw[0] &&
    typeof prevTotalRaw[0] === "object"
      ? (prevTotalRaw[0] as Record<string, unknown>)
      : prevTotalRaw &&
          typeof prevTotalRaw === "object" &&
          !Array.isArray(prevTotalRaw)
        ? (prevTotalRaw as Record<string, unknown>)
        : null;

  const prevTotalCount = Number(first?.totalCount ?? first?.total_count ?? 0);
  const prevStreakCount = Number(
    first?.streakCount ?? first?.streak_count ?? 0,
  );

  const nextTotalCount = prevTotalCount + 1;
  const nextStreakCount = isSameDay
    ? Math.max(prevStreakCount, 1)
    : isConsecutive
      ? prevStreakCount + 1
      : 0; // 연속 끊기면 0으로 초기화 (첫 기록이면 1로 두고 싶다면 isConsecutive ? prevStreakCount + 1 : 1)

  return [
    {
      totalCount: nextTotalCount,
      streakCount: nextStreakCount,
    },
  ];
}

export async function addUseSkin(
  routineAm: SkinProductBase[] = [],
  routinePm: SkinProductBase[] = [],
  date?: string,
): Promise<UseSkinRecordResult> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return { routineAm: [], routinePm: [] };
    }

    const currentDate = (date || getCurrentDateString()).trim();
    const yesterdayDate = getYesterdayDateString(currentDate);

    const { data: existingRow, error: fetchError } = await supabase
      .from(SUPABASE_KEYS.USE_SKIN_RECORD)
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) {
      console.error("📛 Supabase Fetch UseSkin Error:", fetchError.message);
      return { routineAm: [], routinePm: [] };
    }

    const prevDate = String(existingRow?.date ?? "").trim();
    const isSameDay = Boolean(prevDate && prevDate === currentDate);
    const isConsecutive = Boolean(prevDate && prevDate === yesterdayDate);

    const nextRoutineAm = updateRoutineStats(
      existingRow?.routineAm,
      routineAm,
      {
        isConsecutive,
        isSameDay,
      },
    );

    const nextRoutinePm = updateRoutineStats(
      existingRow?.routinePm,
      routinePm,
      {
        isConsecutive,
        isSameDay,
      },
    );

    const nextTotal = buildNextTotal(existingRow?.total, {
      isConsecutive,
      isSameDay,
    });

    const payload: Record<string, unknown> = {
      ...(existingRow?.id ? { id: existingRow.id } : {}),
      user_id: user.id,
      routineAm: nextRoutineAm,
      routinePm: nextRoutinePm,
      total: nextTotal,
      date: currentDate,
    };

    const { error: upsertError } = await supabase
      .from(SUPABASE_KEYS.USE_SKIN_RECORD)
      .upsert(payload, {
        onConflict: "user_id",
      });

    if (upsertError) {
      console.error("📛 Supabase Upsert UseSkin Error:", upsertError.message);
      return { routineAm: [], routinePm: [] };
    }

    return {
      routineAm: nextRoutineAm,
      routinePm: nextRoutinePm,
    };
  } catch (err: unknown) {
    console.error("📛 Add UseSkin Unexpected Error:", err);
    return { routineAm: [], routinePm: [] };
  }
}
