import React from "react";
import styles from "./SkinCalendarWidet.module.css";

interface SkinCalendarHeaderProps {
  year: number;
  month: number;
  isMinMonth: boolean;
  isMaxMonth: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export const SkinCalendarHeader: React.FC<SkinCalendarHeaderProps> = ({
  year,
  month,
  isMinMonth,
  isMaxMonth,
  onPrevMonth,
  onNextMonth,
}) => {
  return (
    <div
      className={styles.sec}
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {!isMinMonth ? (
        <button
          onClick={onPrevMonth}
          className={styles.navBtn}
          aria-label="이전 달"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      ) : (
        <div style={{ width: 28, height: 28 }} />
      )}

      <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
        {year}년 {month}월
      </h2>

      {!isMaxMonth ? (
        <button
          onClick={onNextMonth}
          className={styles.navBtn}
          aria-label="다음 달"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      ) : (
        <div style={{ width: 28, height: 28 }} />
      )}
    </div>
  );
};
