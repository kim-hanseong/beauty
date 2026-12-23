import React from "react";
import styles from "./ScoreGaugeSkeleton.module.css";

export const ScoreGaugeSkeleton: React.FC = () => {
  return (
    <section
      className={styles.card}
      aria-busy="true"
      aria-label="피부 점수 로딩 중"
    >
      {/* 상단 타이틀 */}
      <div className={styles.lb}>
        <span>오늘의 피부 점수</span>
      </div>

      {/* 반원형 게이지 및 중앙 텍스트 영역 */}
      <div className={styles.gauge}>
        <svg viewBox="0 0 220 124" aria-hidden="true">
          <path className={styles.track} d="M20 110 A90 90 0 0 1 200 110" />
        </svg>
        <div className={styles.center}>
          <i className={`${styles.sk} ${styles.skNum}`} />
          <i className={`${styles.sk} ${styles.skWord}`} />
        </div>
      </div>

      {/* 하단 슬라이더 및 눈금 영역 */}
      <div className={styles.ctrl}>
        <i className={`${styles.sk} ${styles.skRange}`} />
        <div className={styles.ticks}>
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} className={`${styles.sk} ${styles.skTick}`} />
          ))}
        </div>
      </div>
    </section>
  );
};
