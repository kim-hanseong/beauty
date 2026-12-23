import styles from "./skinSkeleton.module.css";

type Props = {
  /** 보여줄 스켈레톤 카드 개수 */
  count?: number;
};

export default function RecordListSkeleton({ count = 4 }: Props) {
  return (
    <div
      className={styles.wrap}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className={styles.srOnly}>기록을 불러오는 중입니다</span>

      <div className={`${styles.monthDivider} ${styles.shimmer}`} />

      {Array.from({ length: count }).map((_, i) => (
        <div className={styles.rec} key={i} aria-hidden="true">
          <div className={`${styles.th} ${styles.shimmer}`} />

          <div className={styles.body}>
            <div className={styles.topLine}>
              <span
                className={`${styles.line} ${styles.date} ${styles.shimmer}`}
              />
              <span
                className={`${styles.line} ${styles.day} ${styles.shimmer}`}
              />
            </div>

            <div className={styles.btnWrap}>
              <span className={`${styles.pill} ${styles.shimmer}`} />
              <span className={`${styles.pill} ${styles.shimmer}`} />
              <span className={`${styles.pill} ${styles.shimmer}`} />
            </div>

            {/* 카드마다 태그/메모 유무가 달라 보이도록 */}
            {i % 2 === 0 && (
              <div className={styles.tg}>
                <span className={`${styles.tag} ${styles.shimmer}`} />
                <span
                  className={`${styles.tag} ${styles.tagShort} ${styles.shimmer}`}
                />
              </div>
            )}
            {i % 3 !== 2 && (
              <div className={`${styles.note} ${styles.shimmer}`} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
