"use server";

import { createClient } from "@/app/lib/supabase/server";
import { SUPABASE_KEYS } from "@/shared/lib/supabaseKeys";
import { revalidatePath } from "next/cache";

export interface ProductInput {
  id?: string | number;
  title: string;
  brand: string;
  category: string;
  image_url: string;
  ingredients: string[] | string;
  ad: boolean;
  check: boolean;
}

function normalizeIngredients(ingredients: string[] | string): string[] {
  if (Array.isArray(ingredients)) {
    return ingredients.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof ingredients === "string") {
    return ingredients
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

// ✅ check === false 인 상품 목록 전체 조회 (수정 목록용)
export async function getUncheckedProducts(): Promise<ProductInput[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SEARCH_PRODUCT)
      .select("*")
      .eq("check", false)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("📛 Supabase GetUncheckedProducts Error:", error.message);
      return [];
    }

    return (data ?? []) as ProductInput[];
  } catch (err: unknown) {
    console.error("📛 GetUncheckedProducts Unexpected Error:", err);
    return [];
  }
}

// 추가 및 수정
export async function addProduct(input: ProductInput) {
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

    const payload = {
      user_id: user.id,
      title: input.title.trim(),
      brand: input.brand.trim(),
      category: input.category.trim(),
      image_url: input.image_url.trim(),
      ingredients: normalizeIngredients(input.ingredients),
      ad: Boolean(input.ad),
      check: Boolean(input.check),
    };

    if (input.id !== undefined && input.id !== null) {
      const { data: existingRow, error: selectError } = await supabase
        .from(SUPABASE_KEYS.SEARCH_PRODUCT)
        .select("id")
        .eq("id", input.id)
        .maybeSingle();

      if (selectError) {
        console.error("📛 Supabase CheckProduct Error:", selectError.message);
        return { success: false, error: selectError.message };
      }

      if (existingRow) {
        const { data, error } = await supabase
          .from(SUPABASE_KEYS.SEARCH_PRODUCT)
          .update(payload)
          .eq("id", input.id)
          .select()
          .single();

        if (error) {
          console.error("📛 Supabase UpdateProduct Error:", error.message);
          return { success: false, error: error.message };
        }

        revalidatePath("/");
        return { success: true, data };
      }
    }

    const { data, error } = await supabase
      .from(SUPABASE_KEYS.SEARCH_PRODUCT)
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("📛 Supabase InsertProduct Error:", error.message);
      return { success: false, error: error.message };
    }

    revalidatePath("/");

    return { success: true, data };
  } catch (err: unknown) {
    console.error("📛 AddProduct Unexpected Error:", err);
    return { success: false, error: "서버 오류가 발생했습니다." };
  }
}
