// LastWeekReviewCard.tsx
import styles from "./lastWeekRecords.module.css";
// 일요일 기반일 때 start 가 찍어지니까
// 함수로 이번주 일요일 기반으로 최근 데이터가

//

export type ReviewCardStatus =
  | "unread"
  | "gen"
  | "fail"
  | "done"
  | "snooze"
  | "few";

export interface LastWeekReviewMeta {
  periodLabel: string; // 예: "11월 16일 – 11월 22일 · 7일 중 5일 기록"
  score: number; // 예: 3.8
  delta: number; // 예: 0.4 (양수면 상승, 음수면 하락)
  hintText?: string;
}

export const LastWeekReviewCard = ({
  startWeek,
  endWeek,
}: {
  startWeek: string;
  endWeek: string;
}) => {
  return (
    <div className={styles.wrap}>
      <section className={styles.rv} aria-label="지난주 리뷰">
        <div className={styles.top}>
          <div className={styles.ic}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="M4 7l8 6 8-6" />
            </svg>
            <i className={styles.dot} />
          </div>
          <div className={styles.ttl}>
            <b>지난주 리뷰가 도착해 있어요</b>
            <small>
              {startWeek} ~ {endWeek}
            </small>
          </div>
          <button type="button" className={styles.x} aria-label="나중에 보기">
            ✕
          </button>
        </div>

        <div className={styles.tz}>
          <div className={styles.n}>
            {/* {meta.score.toFixed(1)} */}
            <small>점</small>
          </div>
          <div
          //   className={`${styles.d} ${!isPositiveDelta ? styles.down : ""}`}
          >
            {/* {isPositiveDelta ? "▲" : "▼"} {absDelta} */}
          </div>
          <p className={styles.tzDesc}>
            {/* {meta.hintText ?? ( */}
            <>
              이유와 이번 주 제안은
              <br />
              리뷰에서 확인해요
            </>
            {/* )} */}
          </p>
        </div>

        <div className={styles.acts}>
          <button
            type="button"
            className={styles.go}
            //   onClick={onRequestReview}
          >
            리뷰 받기
          </button>
          <button type="button" className={styles.later}>
            나중에
          </button>
        </div>
      </section>
    </div>
  );
};
