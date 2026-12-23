import React from "react";
import styles from "./skinProfileStates.module.css";

/** 로딩: 실제 폼과 같은 높이의 자리(피부 타입 카드 5개 + 고민 칩) */
export const SkinProfileLoading: React.FC = () => (
  <div aria-busy="true" aria-label="피부 정보 불러오는 중">
    <div className={`${styles.sk} ${styles.title}`} />
    <div className={styles.cards}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className={styles.row}>
          <div className={`${styles.sk} ${styles.dot}`} />
          <div className={styles.lines}>
            <div className={`${styles.sk} ${styles.l1}`} />
            <div className={`${styles.sk} ${styles.l2}`} />
          </div>
        </div>
      ))}
    </div>
    <div className={`${styles.sk} ${styles.title}`} style={{ marginTop: 24 }} />
    <div className={styles.chips}>
      {[64, 78, 56, 70, 62, 74].map((w, i) => (
        <div
          key={i}
          className={`${styles.sk} ${styles.chip}`}
          style={{ width: w }}
        />
      ))}
    </div>
  </div>
);
