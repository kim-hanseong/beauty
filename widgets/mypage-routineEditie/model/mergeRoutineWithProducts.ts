import type {
  SkinProductBase,
  skinRoutine,
} from "@/entities/skin-record/model";
import type { RoutineItem } from "./uniqueTitle";
import type { SkinRecord } from "./useSkinProducts";
import {
  CosmeticCategory,
  SuggestedIngredient,
} from "@/shared/type/SkinConcern";

export interface MergedRoutineItem extends Omit<skinRoutine, "ingredients"> {
  ingredients: SuggestedIngredient[] | string[];
  image_url?: string;
  brand?: string;
  category?: CosmeticCategory | string;
}

export interface MergedSkinRecord {
  routineAm: MergedRoutineItem[];
  routinePm: MergedRoutineItem[];
  streakDays?: number;
  companionText?: string;
}

type ProductRecord = Partial<SkinProductBase> & Record<string, unknown>;

function toRoutineList(raw: unknown): RoutineItem[] {
  if (Array.isArray(raw)) {
    return raw.filter((v): v is RoutineItem =>
      Boolean(v && typeof v === "object"),
    );
  }
  if (raw && typeof raw === "object") return [raw as RoutineItem];
  return [];
}

function pickProductRecord(matched: unknown): ProductRecord | null {
  if (!matched) return null;
  const row = Array.isArray(matched) ? matched[0] : matched;
  if (!row || typeof row !== "object") return null;
  return row as ProductRecord;
}

function normalizeIngredients(
  rawIngredients: unknown,
  fallbackIngredients: unknown,
): SuggestedIngredient[] | string[] {
  if (Array.isArray(rawIngredients) && rawIngredients.length > 0) {
    return rawIngredients as SuggestedIngredient[] | string[];
  }
  if (Array.isArray(fallbackIngredients)) {
    return fallbackIngredients as SuggestedIngredient[] | string[];
  }
  return [];
}

export function mergeRoutineWithProducts(
  skinData: unknown,
  productMap: Map<string, unknown>,
): MergedSkinRecord {
  const row = (Array.isArray(skinData) ? skinData[0] : skinData) as
    | (SkinRecord & Partial<MergedSkinRecord>)
    | undefined;

  const mergeList = (list: RoutineItem[]): MergedRoutineItem[] =>
    list.map((item, index) => {
      const raw = item as RoutineItem & Partial<MergedRoutineItem>;
      const title = typeof raw.title === "string" ? raw.title.trim() : "";
      const product = title ? pickProductRecord(productMap.get(title)) : null;

      const productImage =
        typeof product?.image_url === "string" ? product.image_url.trim() : "";
      const itemImage =
        typeof raw.image_url === "string" ? raw.image_url.trim() : "";
      const finalImage = itemImage || productImage || undefined;

      const category =
        (typeof raw.category === "string" && raw.category.trim()) ||
        (typeof product?.category === "string" && product.category.trim()) ||
        raw.category;

      const brand =
        (typeof raw.brand === "string" && raw.brand.trim()) ||
        (typeof product?.brand === "string" && product.brand.trim()) ||
        undefined;

      return {
        id: typeof raw.id === "number" ? raw.id : index,
        title: title || "이름 없는 단계",
        average: typeof raw.average === "string" ? raw.average : "0",
        startData: typeof raw.startData === "string" ? raw.startData : "",
        startAverage:
          typeof raw.startAverage === "string" ? raw.startAverage : "0",
        totalCount:
          typeof raw.totalCount === "number"
            ? raw.totalCount
            : Number(product?.totalCount ?? 0),
        streakCount:
          typeof raw.streakCount === "number"
            ? raw.streakCount
            : Number(product?.streakCount ?? 0),
        ingredients: normalizeIngredients(
          raw.ingredients,
          product?.ingredients,
        ),
        image_url: finalImage,
        brand,
        category,
      };
    });

  return {
    streakDays: row?.streakDays,
    companionText: row?.companionText,
    routineAm: mergeList(toRoutineList(row?.routineAm)),
    routinePm: mergeList(toRoutineList(row?.routinePm)),
  };
}
