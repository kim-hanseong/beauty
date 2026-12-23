import React from "react";
import styles from "./ImportRecordStates.module.css";

/** 모달 로딩: 날짜 칩 3개 + 옵션 행 2개 자리 (실제 모달과 같은 높이) */
export const ImportRecordSkeleton: React.FC = () => (
  <div
    className={styles.wrap}
    aria-busy="true"
    aria-label="이전 기록 불러오는 중"
  >
    <div className={styles.dates}>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${styles.sk} ${styles.date}`} />
      ))}
    </div>
    {[0, 1].map((i) => (
      <div key={i} className={styles.row}>
        <div className={`${styles.sk} ${styles.check}`} />
        <div className={styles.lines}>
          <div className={`${styles.sk} ${styles.lineTitle}`} />
          <div className={`${styles.sk} ${styles.lineSub}`} />
        </div>
      </div>
    ))}
  </div>
);
