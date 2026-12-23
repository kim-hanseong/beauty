import React from "react";
import { Card } from "@/shared/ui/Card";
import styles from "./SkinCalendarWidgetSkeleton.module.css";

export const SkinCalendarWidgetSkeleton: React.FC = () => {
  return (
    <Card>
      {/* 상단 헤더 영역 스켈레톤 */}
      <div className={styles.sec}>
        <div className={styles.navBtnSkeleton} />
        <div className={styles.titleSkeleton} />
        <div className={styles.navBtnSkeleton} />
      </div>

      {/* 요일 헤더 */}
      <div className={styles.dowHeader}>
        {"일월화수목금토".split("").map((dow) => (
          <div key={dow} className={styles.dow}>
            {dow}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 스켈레톤 (5주 x 7일 = 35칸 대각선 애니메이션 적용) */}
      <div className={styles.calContainer}>
        {Array.from({ length: 35 }, (_, i) => {
          const weekIndex = Math.floor(i / 7);
          const dayIndex = i % 7;

          // 대각선 순차 리프트를 위한 딜레이 계산
          const staggerDelay = (weekIndex + dayIndex) * 80;

          return (
            <div
              key={i}
              style={
                {
                  "--d": `${staggerDelay}ms`,
                } as React.CSSProperties
              }
              className={`${styles.cellSkeleton} ${styles.load}`}
            />
          );
        })}
      </div>

      {/* 하단 범례(Legend) 스켈레톤 */}
      <div className={styles.legend}>
        <div className={styles.legendSkeleton} />
        <div className={styles.legendSkeleton} />
        <div className={styles.legendSkeleton} />
      </div>
    </Card>
  );
};
