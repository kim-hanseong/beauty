import React from "react";
import styles from "./NoteAndTagSkeleton.module.css";

// 실제 태그 너비감을 시뮬레이션하기 위한 임의 폭 설정
const SK_TAG_WIDTHS = ["58px", "58px", "58px", "68px", "58px"];

export const NoteAndTagSkeleton: React.FC = () => {
  return (
    <section
      className={styles.card}
      aria-busy="true"
      aria-label="특이사항 로딩 중"
    >
      {/* 라벨 헤더 */}
      <div className={styles.lb}>
        <span>특이사항</span>
      </div>

      {/* 태그 칩 스켈레톤 묶음 */}
      <div className={styles.chips}>
        {SK_TAG_WIDTHS.map((width, idx) => (
          <i
            key={idx}
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width }}
          />
        ))}
      </div>

      {/* 텍스트 입력창 스켈레톤 */}
      <i className={`${styles.sk} ${styles.skTextarea}`} />
    </section>
  );
};
