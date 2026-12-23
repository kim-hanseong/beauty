"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";

export async function searchProducts(searchQuery: string) {
  try {
    const supabase = await createClient();

    // 1. 현재 로그인한 사용자 확인 (필요시 생략 가능하지만 일관성을 위해 유지)
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return [];
    }

    // 검색어가 비어있다면 빈 배열 반환
    if (!searchQuery.trim()) {
      return [];
    }

    const keyword = `%${searchQuery.trim()}%`;

    // 2. products 테이블에서 product_name 또는 brand에 키워드가 포함된 데이터 검색
    // 💡 .or()를 사용하여 product_name 혹은 brand 중 하나라도 일치하면 조회되도록 설정
    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SEARCH_PRODUCT)
      .select("*")
      .or(`title.ilike.${keyword},brand.ilike.${keyword}`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("📛 Supabase Product Search Error:", error.message);
      return [];
    }

    return data ?? [];
  } catch (err: unknown) {
    console.error("📛 Product Search Unexpected Error:", err);
    return [];
  }
}

export async function recommendProducts(searchQuery: string | string[]) {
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

    const rawList = Array.isArray(searchQuery) ? searchQuery : [searchQuery];
    const targetIngredients = Array.from(
      new Set(rawList.map((item) => String(item).trim()).filter(Boolean)),
    );

    if (targetIngredients.length === 0) {
      return [];
    }

    console.log("recommend ingredients:", targetIngredients);

    // 1. ingredients(jsonb 배열)에 선택한 성분 중 하나라도 포함된 상품 조회
    const orFilter = targetIngredients
      .map((ing) => `ingredients.cs.${JSON.stringify([ing])}`)
      .join(",");

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SEARCH_PRODUCT)
      .select("*")
      .or(orFilter)
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("📛 Supabase Product Search Error:", error.message);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    // 2. ad가 true인 상품을 먼저 오도록 정렬 (동일 ad 상태면 created_at 내림차순 유지)
    return [...data].sort(
      (a, b) => Number(Boolean(b.ad)) - Number(Boolean(a.ad)),
    );
  } catch (err: unknown) {
    console.error("📛 Product Search Unexpected Error:", err);
    return [];
  }
}

export async function Products(searchQuery: string | string[]) {
  try {
    const keywords = (Array.isArray(searchQuery) ? searchQuery : [searchQuery])
      .map((q) => q?.trim())
      .filter((q): q is string => Boolean(q));

    if (keywords.length === 0) {
      return [];
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.warn("⚠️ 로그인된 사용자 정보가 없습니다.");
      return [];
    }

    const results = await Promise.all(
      keywords.map(async (word) => {
        const pattern = `%${word}%`;
        const { data, error } = await supabase
          .from(SUPABASE_KEYS.SEARCH_PRODUCT)
          .select("*")
          .or(`title.ilike.${pattern},brand.ilike.${pattern}`)
          .order("created_at", { ascending: false });

        if (error) {
          console.error(
            `📛 Supabase Product Search Error (${word}):`,
            error.message,
          );
          return [];
        }

        return data ?? [];
      }),
    );

    // 병렬 조회 결과를 하나의 배열로 합치고 중복 행(id 기준) 제거
    const flatRows = results.flat();
    const seen = new Set<string>();

    return flatRows.filter((row: { id?: string | number }, idx: number) => {
      const key = row?.id !== undefined ? String(row.id) : `idx-${idx}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch (err: unknown) {
    console.error("📛 Product Search Unexpected Error:", err);
    return [];
  }
}
