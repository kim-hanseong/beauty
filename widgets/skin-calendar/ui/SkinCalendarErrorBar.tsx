import React from "react";
import styles from "./SkinCalendarErrorBar.module.css";

interface WeatherErrorBarProps {
  onRetry: () => void;
  isRetrying: boolean;
  message?: string;
}

export const SkinCalendarErrorBar: React.FC<WeatherErrorBarProps> = ({
  onRetry,
  isRetrying,
  message = "기록을 불러오지 못했어요",
}) => {
  return (
    <div className={styles.errorBar} role="alert">
      <span>{message}</span>

      <button
        type="button"
        className={styles.retry}
        onClick={onRetry}
        disabled={isRetrying}
      >
        {isRetrying ? (
          <span className={styles.loading}>
            <svg
              className={styles.spinner}
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="rgba(0, 0, 0, 0.3)"
                strokeWidth="3"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            불러오는 중...
          </span>
        ) : (
          "다시 시도"
        )}
      </button>
    </div>
  );
};
