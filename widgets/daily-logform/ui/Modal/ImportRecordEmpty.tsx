import React from "react";
import styles from "./ImportRecordState.module.css";

interface EmptyProps {
  onClose: () => void;
}

export const ImportRecordEmpty: React.FC<EmptyProps> = ({ onClose }) => (
  <div className={styles.empty} role="status">
    <div className={styles.icon} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
      </svg>
    </div>
    <b className={styles.title}>불러올 이전 기록이 없어요</b>
    <p className={styles.desc}>
      최근 3일 안에 남긴 기록이 없어요.
      <br />
      오늘 기록을 먼저 남기면 다음에 불러올 수 있어요.
    </p>
    <button type="button" className={styles.close} onClick={onClose}>
      닫기
    </button>
  </div>
);
