"use client";

import React from "react";
import styles from "./emptyMonth.module.css";

export interface EmptyFilterStateProps {
  onResetFilters?: () => void;
  className?: string;
}

export const EmptyFilterState: React.FC<EmptyFilterStateProps> = ({
  className = "",
}) => {
  return (
    <div className={`${styles.empty} ${className}`.trim()}>
      <div className={styles.ic} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4M8.5 11h5" />
        </svg>
      </div>

      <h2>조건에 맞는 기록이 없어요 </h2>
      <p>
        선택한 필터를 바꾸거나
        <br />
        해제해 보세요
      </p>
    </div>
  );
};
