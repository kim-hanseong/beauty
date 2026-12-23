import React from "react";
import styles from "./ImportRecordState.module.css";

interface ErrorProps {
  onRetry: () => void;
  onClose: () => void;
  isRetrying?: boolean;
}

/** 이전 기록 조회 실패 */
export const ImportRecordError: React.FC<ErrorProps> = ({
  onRetry,
  onClose,
  isRetrying = false,
}) => (
  <div className={styles.empty} role="alert">
    <div className={styles.icon} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 8v5" />
        <path d="M12 16.5v.01" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    </div>
    <b className={styles.title}>이전 기록을 불러오지 못했어요</b>
    <p className={styles.desc}>
      네트워크 상태를 확인하고
      <br />
      잠시 후 다시 시도해 주세요.
    </p>
    <button
      type="button"
      className={styles.close}
      onClick={onRetry}
      disabled={isRetrying}
    >
      {isRetrying ? "불러오는 중..." : "다시 시도"}
    </button>
    <button type="button" className={styles.cancel} onClick={onClose}>
      닫기
    </button>
  </div>
);
