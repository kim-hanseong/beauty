import React from "react";
import styles from "./RoutineStates.module.css";

interface RoutineErrorProps {
  onRetry: () => void;
}

export const RoutineError: React.FC<RoutineErrorProps> = ({ onRetry }) => (
  <div className={styles.errorBox} role="alert">
    <div className={styles.errorIcon}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--warn, #c9695f)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5" />
        <circle cx="12" cy="16.5" r=".6" fill="var(--warn, #c9695f)" />
      </svg>
    </div>
    <div className={styles.errorTitle}>루트를 불러오지 못했어요</div>
    <div className={styles.errorDesc}>
      네트워크를 확인하고 다시 시도해 주세요
    </div>
    <button type="button" className={styles.errorBtn} onClick={onRetry}>
      다시 시도
    </button>
  </div>
);
