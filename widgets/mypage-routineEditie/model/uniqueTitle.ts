import type { SkinRecord } from "./useSkinProducts";

export interface RoutineItem {
  title?: string | null;
  [key: string]: unknown;
}

export function extractUniqueTitles(skinData: unknown): string[] {
  const row = (Array.isArray(skinData) ? skinData[0] : skinData) as
    | SkinRecord
    | undefined;

  const toList = (raw: unknown): RoutineItem[] => {
    if (Array.isArray(raw)) {
      return raw.filter((v): v is RoutineItem =>
        Boolean(v && typeof v === "object"),
      );
    }
    if (raw && typeof raw === "object") return [raw as RoutineItem];
    return [];
  };

  const set = new Set<string>();
  for (const item of [...toList(row?.routineAm), ...toList(row?.routinePm)]) {
    const title = typeof item?.title === "string" ? item.title.trim() : "";
    if (title) set.add(title);
  }

  return Array.from(set);
}
