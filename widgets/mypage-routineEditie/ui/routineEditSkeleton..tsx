"use client";

import styles from "./routineEditSkeleton.module.css";

interface RoutineEditSkeletonProps {
  /** 표시할 단계 카드 개수 (기본값: 3) */
  stepCount?: number;
}

export default function RoutineEditSkeleton({
  stepCount = 3,
}: RoutineEditSkeletonProps) {
  return (
    <div
      className={styles.wrapper}
      role="status"
      aria-busy="true"
      aria-label="루틴 정보를 불러오는 중"
    >
      <div className={styles.container}>
        {/* 1. 아침 / 저녁 세그먼트 탭 */}
        <div className={styles.segment}>
          <div className={`${styles.bone} ${styles.segBtn}`} />
          <div className={`${styles.bone} ${styles.segBtn}`} />
        </div>

        {/* 2. 요약 카드 (루틴 기록 + 연속 완료 + 단짝 배너) */}
        <section className={styles.summaryCard}>
          <div className={styles.summaryTop}>
            <div className={`${styles.bone} ${styles.summaryLabel}`} />
            <div className={styles.streakBox}>
              <div className={`${styles.bone} ${styles.streakLabel}`} />
              <div className={`${styles.bone} ${styles.streakValue}`} />
            </div>
          </div>

          <div className={styles.companionBanner}>
            <div className={`${styles.bone} ${styles.companionAvatar}`} />
            <div className={`${styles.bone} ${styles.companionText}`} />
          </div>
        </section>

        {/* 3. 섹션 헤더 */}
        <div className={styles.sectionHeader}>
          <div className={`${styles.bone} ${styles.sectionTitle}`} />
        </div>

        {/* 4. 단계 카드 리스트 */}
        <div className={styles.stepList}>
          {Array.from({ length: stepCount }).map((_, idx) => (
            <article key={idx} className={styles.stepCard}>
              <div className={styles.stepHeader}>
                <div className={`${styles.bone} ${styles.productThumb}`} />
                <div className={styles.stepMeta}>
                  <div className={`${styles.bone} ${styles.productName}`} />
                  <div className={`${styles.bone} ${styles.subText}`} />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* 5. + 단계 추가 버튼 */}
        <div className={`${styles.bone} ${styles.addStepBtn}`} />
      </div>
    </div>
  );
}
