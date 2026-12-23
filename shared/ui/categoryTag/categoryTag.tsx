import React from "react";
import tagStyles from "./categoryTag.module.css";

export interface CategoryTagProps {
  /** 표시할 카테고리명 (예: "클렌저", "토너", "세럼", "크림", "선크림") */
  category?: string | null;
  /** 추가 클래스명 */
  className?: string;
  /** 추가 인라인 스타일 */
  styles?: React.CSSProperties;
}

const DEFAULT_CATEGORY_COLORS: Record<string, string> = {
  클렌저: "#5f8f7e",
  토너: "#4f8fb0",
  세럼: "#9a7ab8",
  크림: "#c48f5a",
  선크림: "#c9971f",
};

export const CategoryTag: React.FC<CategoryTagProps> = ({
  category,
  className = "",
  styles,
}) => {
  if (!category) return null;

  const badgeColor = DEFAULT_CATEGORY_COLORS[category] ?? "var(--accent)";

  return (
    <span
      className={`${tagStyles.categoryTag ?? "category-tag"} ${className}`.trim()}
      style={{ backgroundColor: badgeColor, ...styles }}
    >
      {category}
    </span>
  );
};
