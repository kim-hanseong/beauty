"use client";

import React, { useState, useEffect, useRef } from "react";
import styles from "./emptyMonth.module.css";

export interface EmptyMonthStateProps {
  monthLabel: number; // 예: "12월" 또는 "2026년 12월"
  recentMonthLabel?: string; // 예: "11월"
  isLoadingRecent?: boolean; // 외부 로딩 상태를 직접 제어할 때 사용
  onViewRecentMonth?: () => void | Promise<unknown>;
  onSelectOtherMonth?: () => void;
  className?: string;
}

export const EmptyMonthState: React.FC<EmptyMonthStateProps> = ({
  monthLabel,
  className = "",
}) => {
  const [internalLoading, setInternalLoading] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const recent = monthLabel - 1;
  if (monthLabel == 1) {
    recent === 12;
  }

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
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4M16 3v4M3 10h18M9 15h6" />
        </svg>
      </div>

      <h2>{monthLabel}월 에는 아직 기록이 없어요</h2>
      <p>
        다른 달의 기록을 둘러보거나
        <br />
        오늘 기록을 남겨 보세요
      </p>
    </div>
  );
};
