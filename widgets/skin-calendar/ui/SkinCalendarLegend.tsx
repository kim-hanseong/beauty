import React from "react";
import styles from "./SkinCalendarWidet.module.css";

export const SkinCalendarLegend: React.FC = () => {
  return (
    <div className={styles.legend}>
      <span>
        <i className={`${styles.dot} ${styles.dOk}`} /> 좋음
      </span>
      <span>
        <i className={`${styles.dot} ${styles.dMid}`} /> 보통
      </span>
      <span>
        <i className={`${styles.dot} ${styles.dWarn}`} /> 트러블
      </span>
    </div>
  );
};
