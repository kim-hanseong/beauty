import React from "react";
import styles from "./skinProfileStates.module.css";
import { Card } from "@/shared/ui/Card";

interface ErrorProps {
  onRetry: () => void;
  isRetrying?: boolean;
}

/**
 * 에러: 폼 자리를 통째로 대체한다.
 * 저장된 피부 정보를 못 불러온 상태에서 빈 폼을 보여 주면
 * 저장 시 기존 정보가 빈 값으로 덮어써질 수 있어서, 폼과 저장 버튼을 모두 숨긴다.
 */
export const SkinProfileError: React.FC<ErrorProps> = ({
  onRetry,
  isRetrying = false,
}) => (
  <div className={styles.wrap}>
    <div className={styles.err} role="alert">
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
      <b className={styles.etitle}>피부 정보를 불러오지 못했어요</b>
      <p className={styles.edesc}>
        저장해 둔 정보가 지워지지 않도록
        <br />
        편집을 잠시 멈췄어요. 다시 시도해 주세요.
      </p>
      <button
        type="button"
        className={styles.retry}
        onClick={onRetry}
        disabled={isRetrying}
      >
        {isRetrying ? "불러오는 중..." : "다시 시도"}
      </button>
    </div>
  </div>
);
