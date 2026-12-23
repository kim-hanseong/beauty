import React from "react";
import styles from "./ScoreGaugeCard.module.css";

const LEN = Math.PI * 90;
const WORDS = [
  "점수 없음", // 0일 때 표시할 문구 (원하시면 ""로 두셔도 됩니다)
  "트러블이 많아요",
  "컨디션이 별로예요",
  "보통이에요",
  "피부가 좋아요",
  "최고의 컨디션이에요",
];

interface ScoreGaugeCardProps {
  value?: number; // 0~5 (없으면 0)
  onChange: (value: number) => void;
}

export const ScoreGaugeCard: React.FC<ScoreGaugeCardProps> = ({
  value,
  onChange,
}) => {
  const safeValue = value ?? 0;
  const tone =
    safeValue <= 2 ? styles.low : safeValue === 3 ? styles.mid : styles.high;

  return (
    <section className={`${styles.card} ${tone}`}>
      <div className={styles.lb}>
        오늘의 피부 점수 <em>밀어서 조절해요</em>
      </div>

      <div className={styles.gauge}>
        <svg viewBox="0 0 220 124" aria-hidden="true">
          <path className={styles.track} d="M20 110 A90 90 0 0 1 200 110" />
          <path
            className={styles.fill}
            d="M20 110 A90 90 0 0 1 200 110"
            style={{ strokeDasharray: `${(LEN * safeValue) / 5} ${LEN}` }}
          />
        </svg>
        <div className={styles.center}>
          <div className={styles.num}>
            {safeValue}
            <small>/ 5</small>
          </div>
          <div className={styles.word}>{WORDS[safeValue] ?? ""}</div>
        </div>
      </div>

      <div className={styles.ctrl}>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={safeValue}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="오늘의 피부 점수"
        />
        <div className={styles.ticks}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={n === safeValue ? styles.on : ""}>
              {n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
