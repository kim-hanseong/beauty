import React from "react";
import styles from "./WeatherStates.module.css";

interface WeatherErrorProps {
  onRetry: () => void;
}

export const WeatherError: React.FC<WeatherErrorProps> = ({ onRetry }) => (
  <section className={`${styles.scene} ${styles.error}`} role="alert">
    <div className={styles.art}>
      <div className={styles.errIcon}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--sub, #6f7c77)"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1 .5 7.97" />
          <path d="M9 18h6" />
          <path d="M4 4l16 16" />
        </svg>
      </div>
    </div>
    <div>
      <div className={styles.errTitle}>날씨를 불러오지 못했어요</div>
      <div className={styles.d}>네트워크를 확인하고 다시 시도해 주세요</div>
      <button type="button" className={styles.errBtn} onClick={onRetry}>
        다시 시도
      </button>
    </div>
  </section>
);
