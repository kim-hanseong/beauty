import styles from "./weeklyRatingCompare.module.css";

interface WeeklyRatingCompareProps {
  usedRating: number;
  unusedRating: number;
  usedWeeks?: number;
  unusedWeeks?: number;
}

export default function WeeklyRatingCompare({
  usedRating,
  unusedRating,
  usedWeeks,
  unusedWeeks,
}: WeeklyRatingCompareProps) {
  const difference = usedRating - unusedRating;
  const percentage = unusedRating > 0 ? (difference / unusedRating) * 100 : 0;

  const isPositive = difference >= 0;

  const usedWidth = `${Math.min((usedRating / 5) * 100, 100)}%`;
  const unusedWidth = `${Math.min((unusedRating / 5) * 100, 100)}%`;

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.title}>제품 사용 효과 비교</h3>
          <p className={styles.description}>사용 여부에 따른 주간 피부 평점</p>
        </div>

        <span
          className={`${styles.badge} ${
            isPositive ? styles.positive : styles.negative
          }`}
        >
          {isPositive ? "+" : ""}
          {difference.toFixed(1)}점
        </span>
      </header>

      <div className={styles.comparison}>
        <div className={`${styles.ratingBox} ${styles.unused}`}>
          <span className={styles.label}>
            <span className={styles.unusedDot} />
            사용하지 않은 주
          </span>

          <strong className={styles.rating}>{unusedRating.toFixed(1)}</strong>

          <span className={styles.subLabel}>
            {unusedWeeks !== undefined
              ? `${unusedWeeks}주 기록`
              : "주간 평균 평점"}
          </span>

          <div className={styles.progress}>
            <div
              className={styles.unusedProgress}
              style={{ width: unusedWidth }}
            />
          </div>
        </div>
        <div className={`${styles.ratingBox} ${styles.used}`}>
          <span className={styles.label}>
            <span className={styles.usedDot} />
            사용한 주
          </span>

          <strong className={styles.rating}>{usedRating.toFixed(1)}</strong>

          <span className={styles.subLabel}>
            {usedWeeks !== undefined ? `${usedWeeks}주 기록` : "주간 평균 평점"}
          </span>

          <div className={styles.progress}>
            <div className={styles.usedProgress} style={{ width: usedWidth }} />
          </div>
        </div>
      </div>

      <div className={styles.result}>
        <div className={styles.resultHeader}>
          <span className={styles.resultTitle}>평점 변화</span>

          <strong
            className={`${styles.percentage} ${
              isPositive ? styles.positiveText : styles.negativeText
            }`}
          >
            {isPositive ? "+" : ""}
            {percentage.toFixed(1)}%
          </strong>
        </div>

        <div className={styles.resultValues}>
          <div>
            <span>미사용</span>
            <strong>{unusedRating.toFixed(1)}</strong>
          </div>

          <div className={styles.arrow}>
            <span>{isPositive ? "→" : "←"}</span>
          </div>

          <div>
            <span>사용</span>
            <strong
              className={isPositive ? styles.positiveText : styles.negativeText}
            >
              {usedRating.toFixed(1)}
            </strong>
          </div>
        </div>

        <p className={styles.message}>
          {difference === 0
            ? "제품 사용 여부에 따른 평점 차이가 없어요."
            : `제품 사용 주의 평균 평점이 ${
                isPositive ? "미사용 주보다" : "미사용 주보다"
              } ${Math.abs(difference).toFixed(1)}점 ${
                isPositive ? "높아요." : "낮아요."
              }`}
        </p>
      </div>

      <p className={styles.notice}>
        ※ 평점 차이는 관찰된 결과이며 제품 사용으로 인한 인과관계를 의미하지
        않습니다.
      </p>
    </section>
  );
}
