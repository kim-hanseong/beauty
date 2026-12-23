import React from "react";
import styles from "./MealLogState.module.css";

export const MealSkeletonCard: React.FC = () => {
  return (
    <section className={styles.card}>
      <div className={styles.lb}>식단 기록</div>
      {["아침", "점심", "저녁", "간식"].map((label, idx, arr) => (
        <div
          key={label}
          className={styles.field}
          style={idx === arr.length - 1 ? { marginBottom: 0 } : undefined}
        >
          <span>{label}</span>
          <div className={`${styles.input} ${styles.sk}`} />
        </div>
      ))}
    </section>
  );
};
