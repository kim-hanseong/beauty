import React from "react";
import styles from "./SleepSkeleton.module.css";

export const SleepSkeletonCard: React.FC = () => {
  return (
    <section className={styles.card} aria-busy="true">
      <div className={styles.lb}>
        수면 시간<em>어젯밤</em>
      </div>
      <i className={`${styles.sk} ${styles.skNum}`} />
      <i className={`${styles.sk} ${styles.skBar}`} />
      <div className={`${styles.scale} ${styles.scaleDim}`}>
        <span>0</span>
        <span>6</span>
        <span>12</span>
      </div>
    </section>
  );
};
