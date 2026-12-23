import React from "react";
import styles from "./SkinGraphWidget.module.css";

interface SkinGraphHeaderProps {
  month: number;
  startDate: number;
  endDate: number;
}

export const SkinGraphHeader: React.FC<SkinGraphHeaderProps> = ({
  month,
  startDate,
  endDate,
}) => {
  return (
    <div className={styles.sec}>
      <h2>피부 컨디션 추이</h2>
      <span>
        {month}월 {startDate}일 ~ {month}월 {endDate}일 (주간)
      </span>
    </div>
  );
};
