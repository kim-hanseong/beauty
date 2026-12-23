import React from "react";
import styles from "./RoutineStates.module.css";

interface RoutineEmptyProps {
  tabLabel: "아침" | "저녁";
  onCreate: () => void;
}

export const RoutineEmpty: React.FC<RoutineEmptyProps> = ({
  tabLabel,
  onCreate,
}) => (
  <div className={styles.emptyBox}>
    <div className={styles.emptyIcon}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--accent, #5f8f7e)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" />
      </svg>
    </div>
    <div className={styles.emptyTitle}>아직 {tabLabel} 세안 루트가 없어요</div>
    <div className={styles.emptyDesc}>
      자주 쓰는 순서를 저장하면 매일 체크만 하면 돼요
    </div>
    <button type="button" className={styles.emptyBtn} onClick={onCreate}>
      루트 만들기
    </button>
  </div>
);
