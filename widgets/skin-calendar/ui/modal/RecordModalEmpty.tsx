import React from "react";
import styles from "./RecordModalStates.module.css";

interface RecordModalEmptyProps {
  dateText?: string;
  onClose?: () => void;
}

export const RecordModalEmpty: React.FC<RecordModalEmptyProps> = ({
  dateText = "",
  onClose,
}) => {
  return (
    <div className={styles.dlg}>
      <div className={styles.mh}>
        <div>
          <small>{dateText}</small>
          <h3>저장된 기록</h3>
        </div>
        <button
          type="button"
          className={styles.mx}
          onClick={onClose}
          aria-label="닫기"
        >
          ✕
        </button>
      </div>

      <div className={styles.state}>
        <div className={styles.sicon}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="5" width="16" height="15" rx="3" />
            <path d="M8 3v4M16 3v4M4 10h16" />
          </svg>
        </div>
        <div className={styles.stitle}>이 날은 기록이 없어요</div>
        <div className={styles.sdesc}>아직 아무것도 남기지 않은 날이에요</div>
      </div>
    </div>
  );
};
