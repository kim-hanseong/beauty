import React from "react";
import styles from "./RoutineStates.module.css";

interface RoutineSkeletonProps {
  rows?: number;
}

export const RoutineSkeleton: React.FC<RoutineSkeletonProps> = ({
  rows = 4,
}) => (
  <div role="status" aria-label="세안 루트를 불러오는 중">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className={styles.skeletonRow}>
        <i className={styles.skeletonNum} />
        <i className={styles.skeletonBar} />
      </div>
    ))}
  </div>
);
