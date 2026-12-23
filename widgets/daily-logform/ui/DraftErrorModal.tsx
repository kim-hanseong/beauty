import React from "react";
import styles from "./DraftErrorModal.module.css";

interface DraftErrorModalProps {
  isRetrying: boolean;
  onRetry: () => void;
  onStartFresh: () => void;
}

export const DraftErrorModal: React.FC<DraftErrorModalProps> = ({
  isRetrying,
  onRetry,
  onStartFresh,
}) => (
  <div
    className={styles.modal}
    role="alertdialog"
    aria-labelledby="draft-err-title"
    aria-describedby="draft-err-desc"
  >
    <div className={styles.icon}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--warn, #c9695f)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M12 11.5v3" />
        <path d="M12 17.5h.01" />
      </svg>
    </div>

    <div className={styles.title} id="draft-err-title">
      임시저장 기록을 불러오지 못했어요
    </div>
    <div className={styles.desc} id="draft-err-desc">
      작성 중이던 기록을 가져오는 데 실패했어요.
      <br />
      네트워크를 확인하고 다시 시도해 주세요.
    </div>

    <div className={styles.note}>
      <span aria-hidden="true">!</span>
      이대로 새로 작성해서 저장하면 기존 임시저장이 사라질 수 있어요.
    </div>

    <button
      type="button"
      className={styles.primary}
      onClick={onRetry}
      disabled={isRetrying}
    >
      {isRetrying ? "불러오는 중…" : "다시 시도"}
    </button>
    <button
      type="button"
      className={styles.ghost}
      onClick={onStartFresh}
      disabled={isRetrying}
    >
      새로 작성하기
    </button>
  </div>
);
