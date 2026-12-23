import React from "react";
import styles from "./WeatherStates.module.css";

export const WeatherSkeleton: React.FC = () => (
  <section
    className={`${styles.scene} ${styles.sunny}`}
    aria-busy="true"
    aria-label="날씨를 불러오는 중"
  >
    <div className={styles.art}>
      <div className={styles.skArt} />
    </div>
    <div>
      <div className={styles.skTemp} />
      <div className={styles.skDesc} />
      <div className={styles.skTip} />
    </div>
  </section>
);
