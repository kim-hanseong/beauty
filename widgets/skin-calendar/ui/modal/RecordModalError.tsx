import React from "react";
import styles from "./RecordModalStates.module.css";
import { CloseBtn } from "@/shared/ui/closeBtn/closeBtn";

interface RecordModalErrorProps {
  onRetry: () => void;
  onClose: () => void;
}

export const RecordModalError: React.FC<RecordModalErrorProps> = ({
  onRetry,
  onClose,
}) => {
  return (
    <div className={styles.dlg}>
      <div className={styles.mh}>
        <div>
          <h3>저장된 기록</h3>
        </div>
        <CloseBtn onClose={onClose} />
      </div>

      <div className={`${styles.state} ${styles.err}`} role="alert">
        <div className={styles.sicon}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--warn)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5v5" />
            <path d="M12 16.5h.01" />
          </svg>
        </div>
        <div className={styles.stitle}>기록을 불러오지 못했어요</div>
        <div className={styles.sdesc}>
          네트워크를 확인하고 다시 시도해 주세요
        </div>
        <button type="button" className={styles.btn} onClick={onRetry}>
          다시 시도
        </button>
      </div>
    </div>
  );
};
