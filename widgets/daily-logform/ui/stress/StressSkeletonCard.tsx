import React from "react";
import styles from "./StressCard.module.css";

export const StressSkeletonCard: React.FC = () => {
  return (
    <section className={styles.card} aria-busy="true">
      <div className={styles.lb}>
        스트레스 지수<em>1 낮음 · 5 높음</em>
      </div>
      <div className={styles.seg}>
        <i className={`${styles.sk} ${styles.skBtn}`} />
        <i className={`${styles.sk} ${styles.skBtn}`} />
        <i className={`${styles.sk} ${styles.skBtn}`} />
        <i className={`${styles.sk} ${styles.skBtn}`} />
        <i className={`${styles.sk} ${styles.skBtn}`} />
      </div>
    </section>
  );
};
