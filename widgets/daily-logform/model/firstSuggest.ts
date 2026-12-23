import { useMemo } from "react";
import { SuggestionItem, SuggestMapByField,} from "@/shared/type/saveRecord";


/**
 * suggestions 배열에서 같은 field가 여러 개일 때 첫 번째 항목만 남긴 맵을 반환합니다.
 */
export function useFirstSuggestByField(
  suggestions: SuggestionItem[] | undefined | null,
): SuggestMapByField {
  return useMemo(() => {
    const map: SuggestMapByField = {};
    if (!Array.isArray(suggestions)) return map;

    for (const item of suggestions) {
      if (item?.field && !map[item.field]) {
        map[item.field] = item;
      }
    }

    return map;
  }, [suggestions]);
}
