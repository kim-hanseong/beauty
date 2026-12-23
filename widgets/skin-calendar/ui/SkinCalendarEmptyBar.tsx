import React from "react";
import styles from "./SkinCalendarEmpty.module.css";

export const SkinCalendarEmptyBar = ({}) => {
  return (
    <div className={`${styles.msgBar} ${styles.empty}`} role="status">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="5" width="16" height="15" rx="3" />
        <path d="M8 3v4M16 3v4M4 10h16" />
      </svg>
      <span>이 달에는 아직 기록이 없어요</span>
    </div>
  );
};
